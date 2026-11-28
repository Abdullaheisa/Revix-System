# التوثيق التقني: آلية التوافر اللحظي وحجز أكثر من سيارة من نفس الفئة في نفس المدة

**الملف المرجعي في الكود:** [`backend/src/modules/partner/partnerOfferService.ts`](backend/src/modules/partner/partnerOfferService.ts)

---

## 1. توصيف المشكلة (Problem Statement)

في بعض منصات حجز السيارات (OTA / Partner Websites)، يتم التعامل مع الـ `vehicleId` الراجع من الـ API باعتباره **سيارة فردية واحدة (Single Physical Unit)**.  
بناءً على هذا الافتراض، بمجرد إتمام أول حجز على `vehicle_id` معين في فترة زمنية محددة، يقوم الموقع الشريك بإغلاق هذا الـ `vehicle_id` محلياً لنفس التواريخ، مما يؤدي إلى حجب باقي السيارات المتاحة من نفس الفئة والموديل عن العملاء الآخرين.

---

## 2. الحل المعماري: الفصل بين العرض (Offer) والوحدة الفعلية (Physical Unit)

يعتمد النظام في `PartnerOfferService` على فصل **هوية العرض التجاري (`vehicleId`)** عن **الوحدات الفعلية في الأسطول (`fleet_vehicles`)**:

### أ. تجميع الأسطول تحت `vehicleId` موحّد (`buildOffers`)
في الدالة `buildOffers(parentCompany)`:
1. يتم جلب جميع المركبات المسموح بها في الشبكة (الشركة الأم + الشركات المحلية المرتبطة) عبر:
   `this.store.listFleetVehicles(parentCompany.id, { includeNetwork: true })`
2. يتم استبعاد المركبات غير الصالحة للتشغيل (`status === "maintenance" || status === "out_of_service"`) والمركبات غير المكتملة (صورة + مواصفات + تسعير).
3. يتم تجميع المركبات المتطابقة تحت مفتاح تجميع (`groupKey`):
   ```ts
   const groupKey = `${ownerCompanyId}|${v.variantId}|${country}|${currency}|${r1}|${r2}|${r3}`;
   const vehicleId = deterministicUuid(groupKey);
   ```
4. كل `PartnerOfferInternal` يحتفظ داخلياً بـ:
   - `vehicleId`: معرّف العرض الثابت والمطابق بين `GET /catalog` و `GET /availability` و `POST /quote` و `POST /bookings`.
   - `branchIds`: مجموعة الفروع التي يتوفر فيها هذا العرض.
   - `vehicles`: مصفوفة بكل المركبات الفعلية (`FleetVehicleRecord[]`) التابعة لهذا العرض.

> **النتيجة:** لو لدى الشركة 5 سيارات من نفس الفئة والسعر في نفس المدينة، يتم تمثيلها بـ `vehicleId` واحد في الكتالوج، بينما يحتوي داخلياً على 5 وحدات فعلية قابلة للحجز.

---

## 3. حساب التوافر اللحظي (`countAvailableUnitsForOffer` & `searchAvailability`)

عند كل طلب بحث في `GET /availability`، لا يعتمد النظام على حالة ثابتة مخزّنة، بل يحسب عدد الوحدات المتاحة فعلياً في الوقت الحقيقي لكل فرع من فروع المدينة الموحّدة (`pickupLoc._branchRefs`).

### معادلة الحساب داخل `countAvailableUnitsForOffer(offer, branchId, pickupDate, returnDate)`

1. **الوحدات المؤهلة في الفرع:**
   ```ts
   const branchVehicles = offer.vehicles.filter(
     (v) => v.branchId === branchId && v.status === "available",
   );
   ```
2. **طرح العقود النشطة المتداخلة (`rental_contracts`):**
   يتم فحص عقود الإيجار ذات الحالة `status === "active"` والتي يتداخل نطاقها الزمني مع فترة البحث:
   ```ts
   c.status === "active" &&
   c.startDate <= returnDate &&
   c.endDate >= pickupDate
   ```
   ويتم استبعاد معرّفات السيارات المشغولة (`busyVehicleIds`) لحساب عدد السيارات الفعلية غير المؤجرة:
   ```ts
   const freePhysical = branchVehicles.filter((v) => !busyVehicleIds.has(v.id)).length;
   ```
3. **طرح الحجوزات القائمة المتداخلة (`reservations`):**
   يتم عد الحجوزات ذات الحالة `pending` أو `confirmed` لنفس الفرع ونفس الـ `variantId` وفي نفس الفترة الزمنية:
   ```ts
   (r.status === "pending" || r.status === "confirmed") &&
   r.branchId === branchId &&
   r.variantId === offer.variantId &&
   r.pickupDate <= returnDate &&
   r.returnDate >= pickupDate
   ```
4. **صافي الوحدات المتاحة في الفرع:**
   ```ts
   return Math.max(0, freePhysical - overlappingReservations);
   ```

### التجميع على مستوى المدينة الموحّدة (`searchAvailability`)
تقوم `searchAvailability` بالمرور على كل الفروع المرتبطة بالمدينة المطلوبة (`pickupLoc._branchRefs` سواء كانت تابعة للشركة الأم أو الشركات المحلية) وجمع صافي الوحدات المتاحة:
```ts
let avail = 0;
for (const ref of matchingRefs) {
  avail += await this.countAvailableUnitsForOffer(
    offer,
    ref.branchId,
    params.pickup_date,
    params.return_date,
  );
}
if (avail <= 0) continue;
```
- طالما `avail > 0`، يستمر `vehicleId` في الظهور ضمن نتائج `GET /availability`.
- لا يختفي العرض من نتائج البحث إلا عندما يصل عدد الوحدات المتاحة في كل فروع المدينة إلى `0`.

---

## 4. آلية الحجز المتعدد ومنع التعارض (`createBooking`)

عند استقبال طلب حجز جديد عبر `POST /bookings`:

1. **منع التكرار بالخطأ (Idempotency) بدون منع الحجوزات الجديدة:**
   - يتم فحص `external_booking_id` (والتحقق من مطابقته لـ `Idempotency-Key` إن وُجد).
   - إذا أرسل الشريك **نفس** `external_booking_id` لنفس الحجز (بسبب Retry مثلاً)، يرجع النظام نفس الحجز (`isReplay: true`) بدون خصم وحدة جديدة.
   - إذا أرسل الشريك `external_booking_id` **جديد** لعميل آخر على نفس `vehicle_id` ونفس التواريخ، يتعامل النظام معه كحجز مستقل جديد.
2. **اختيار الفرع المتاح تلقائياً (`targetBranchId`):**
   - يمر النظام على الفروع المطابقة في المدينة (`matchingRefs`) ويختار أول فرع لديه `branchAvail > 0`.
   - إذا كانت كل الوحدات في جميع الفروع محجوزة (`!targetBranchId`)، يرفض الطلب برمز `409 VEHICLE_UNAVAILABLE`.
3. **تثبيت الحجز على مستوى الفئة والفرع:**
   - يتم إنشاء سجل `reservation` مرتبط بـ `variantId` و `targetBranchId` بحالة `confirmed` مع `allowSimilar: true`.
   - في البحث التالي مباشرةً (`GET /availability`)، تنخفض قيمة `avail` بمقدار `1` تلقائياً، ويبقى العرض متاحاً لباقي الوحدات الفارغة.

---

## 5. مخطط تسلسلي لعملية حجز عميلين في نفس الفترة

```mermaid
sequenceDiagram
    autonumber
    participant Partner as Partner Website
    participant API as Partner API (PartnerOfferService)
    participant Fleet as Fleet & Reservations DB

    Note over Fleet: الأسطول يحتوي 5 وحدات من الفئة X في القاهرة (CAI)

    Partner->>API: GET /availability (CAI, 2026-12-01..2026-12-05)
    API->>Fleet: countAvailableUnitsForOffer (freePhysical=5, overlapping=0)
    API-->>Partner: يرجع vehicleId = V1 (متاح 5 وحدات ضمنياً)

    Partner->>API: POST /bookings (vehicle_id=V1, external_booking_id="ORD-101")
    API->>Fleet: تحقق من التوافر (5 > 0) ثم إنشاء Reservation #1
    API-->>Partner: 201 Confirmed (متبقي 4 وحدات)

    Partner->>API: GET /availability (CAI, 2026-12-01..2026-12-05)
    API->>Fleet: countAvailableUnitsForOffer (freePhysical=5, overlapping=1 => 4)
    API-->>Partner: يرجع نفس vehicleId = V1 (لأن 4 > 0)

    Partner->>API: POST /bookings (vehicle_id=V1, external_booking_id="ORD-102")
    API->>Fleet: تحقق من التوافر (4 > 0) ثم إنشاء Reservation #2
    API-->>Partner: 201 Confirmed (متبقي 3 وحدات)
```

---

## 6. متطلبات التكامل من جهة الموقع الشريك (Partner Integration Rules)

لضمان عدم إغلاق الفئة من طرف الموقع الشريك بعد أول حجز، يجب على فريق التكامل لدى الشريك الالتزام بالتالي:

1. **عدم حظر `vehicleId` محلياً بعد الحجز:** اعتبار `vehicleId` معرّف عرض/فئة وليس رقم شاسيه أو لوحة سيارة فردية.
2. **الاستعلام الحي قبل الحجز:** استدعاء `GET /availability` (و/أو `POST /quote`) عند كل بحث جديد من العميل بدلاً من الاعتماد على Cache قديم للتوافر.
3. **معرّف حجز خارجي فريد:** إرسال `external_booking_id` مختلف لكل عملية حجز فعلية جديدة، واستخدام نفس القيمة فقط عند إعادة المحاولة (Retry) لنفس الطلب.
