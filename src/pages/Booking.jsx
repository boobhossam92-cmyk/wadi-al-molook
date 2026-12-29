import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/booking.css";

const HOURLY_RATE = 1000;
const MAX_GUESTS = 500;
const STORAGE_KEY = "wadi-al-molook-bookings";

const extraServices = [
  {
    id: "buffet",
    title: "بوفيه",
    description: "تجهيز وتقديم الطعام للضيوف، مع خيارات متنوعة.",
  },
  {
    id: "photo",
    title: "جلسة تصوير",
    description: "جلسة تصوير احترافية للعروسين.",
  },
  {
    id: "lighting",
    title: "الإضاءة والصوت",
    description: "تجهيزات صوت وإضاءة مناسبة للأجواء الاحتفالية.",
  },
  {
    id: "organizing",
    title: "تنظيم الحفل",
    description: "الاهتمام بتجهيز وتنظيم تفاصيل المناسبة.",
  },
  {
    id: "extra",
    title: "خدمات إضافية",
    description: "خدمات أخرى حسب احتياج مناسبتك.",
  },
];

const initialForm = {
  name: "",
  phone: "",
  date: "",
  startTime: "",
  hours: 3,
  guests: "",
};

const getToday = () => new Date().toISOString().split("T")[0];

const loadBookings = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};

const saveBookings = (list) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // لو المتصفح مانع التخزين، الطلب هيفضل ظاهر لحد ما الصفحة تتقفل
  }
};

function Field({ label, error, children }) {
  return (
    <label className={`bk-field ${error ? "is-invalid" : ""}`}>
      <span>{label}</span>
      {children}
      {error && <small className="bk-error">{error}</small>}
    </label>
  );
}

export default function Booking() {
  const [form, setForm] = useState(initialForm);
  const [selectedServices, setSelectedServices] = useState([]);
  const [errors, setErrors] = useState({});
  const [lastBooking, setLastBooking] = useState(null);
  const [bookings, setBookings] = useState(loadBookings);

  const hours = Number(form.hours) || 0;
  const total = hours * HOURLY_RATE;
  const selectedTitles = extraServices
    .filter((s) => selectedServices.includes(s.id))
    .map((s) => s.title);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    if (name === "guests" && value !== "") {
      newValue = String(Math.min(Number(value), MAX_GUESTS));
    }

    setForm((prev) => ({ ...prev, [name]: newValue }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setLastBooking(null);
  };

  const toggleService = (id) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
    setLastBooking(null);
  };

  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "من فضلك اكتب الاسم بالكامل";
    }

    if (!/^01[0125]\d{8}$/.test(form.phone.trim())) {
      newErrors.phone = "اكتب رقم موبايل مصري صحيح (11 رقم)";
    }

    if (!form.date) {
      newErrors.date = "اختار تاريخ الفرح";
    } else if (form.date < getToday()) {
      newErrors.date = "التاريخ لازم يكون من النهارده أو بعده";
    }

    if (!form.startTime) {
      newErrors.startTime = "اختار وقت بداية الحفل";
    }

    if (hours < 1) {
      newErrors.hours = "عدد الساعات لازم يكون ساعة على الأقل";
    }

    const guests = Number(form.guests);
    if (!guests || guests < 1) {
      newErrors.guests = "اكتب عدد الأشخاص المتوقع";
    } else if (guests > MAX_GUESTS) {
      newErrors.guests = `أقصى سعة للقاعة ${MAX_GUESTS} شخص`;
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setLastBooking(null);
      return;
    }

    const booking = {
      id: Date.now(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      date: form.date,
      startTime: form.startTime,
      hours,
      guests: Number(form.guests),
      services: selectedTitles,
      total,
      createdAt: new Date().toLocaleString("ar-EG"),
    };

    const updated = [booking, ...bookings];
    setBookings(updated);
    saveBookings(updated);

    setLastBooking(booking);
    setForm(initialForm);
    setSelectedServices([]);
    setErrors({});
  };

  return (
    <div className="bk-page" translate="no">
      <header className="bk-header">
        <Link to="/" className="bk-back">
          ← الرئيسية
        </Link>
        <h1>احجز مناسبتك معنا</h1>
        <p>أخبرنا بتفاصيل مناسبتك وسنتواصل معك لتأكيد التفاصيل.</p>
      </header>

      <form className="bk-layout" onSubmit={handleSubmit} noValidate>
        <div className="bk-main">
          <section className="bk-card">
            <h2>بيانات الحجز</h2>
            <div className="bk-grid">
              <Field label="الاسم بالكامل" error={errors.name}>
                <input name="name" value={form.name} onChange={handleChange} />
              </Field>

              <Field label="رقم الموبايل" error={errors.phone}>
                <input
                  name="phone"
                  type="tel"
                  placeholder="01xxxxxxxxx"
                  value={form.phone}
                  onChange={handleChange}
                />
              </Field>

              <Field label="تاريخ الفرح" error={errors.date}>
                <input
                  name="date"
                  type="date"
                  min={getToday()}
                  value={form.date}
                  onChange={handleChange}
                />
              </Field>

              <Field label="وقت بداية الحفل" error={errors.startTime}>
                <input
                  name="startTime"
                  type="time"
                  value={form.startTime}
                  onChange={handleChange}
                />
              </Field>

              <Field label="عدد ساعات الحجز" error={errors.hours}>
                <input
                  name="hours"
                  type="number"
                  min="1"
                  value={form.hours}
                  onChange={handleChange}
                />
              </Field>

              <Field label="عدد الأشخاص المتوقع" error={errors.guests}>
                <input
                  name="guests"
                  type="number"
                  min="1"
                  max={MAX_GUESTS}
                  value={form.guests}
                  onChange={handleChange}
                />
              </Field>
            </div>
          </section>

          <section className="bk-card">
            <h2>أضف لمناسبتك ما يجعلها مميزة</h2>
            <div className="bk-options">
              {extraServices.map((service) => {
                const isSelected = selectedServices.includes(service.id);
                return (
                  <label
                    key={service.id}
                    className={`bk-option ${isSelected ? "is-selected" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleService(service.id)}
                    />
                    <div className="bk-option-img" />
                    <span className="bk-option-title">{service.title}</span>
                    <span className="bk-option-desc">
                      {service.description}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="bk-summary">
          <h2>ملخص الطلب</h2>
          <dl>
            <dt>اسم العميل</dt>
            <dd>{form.name || "—"}</dd>

            <dt>رقم الموبايل</dt>
            <dd>{form.phone || "—"}</dd>

            <dt>تاريخ المناسبة</dt>
            <dd>{form.date || "—"}</dd>

            <dt>وقت البداية</dt>
            <dd>{form.startTime || "—"}</dd>

            <dt>عدد الأشخاص</dt>
            <dd>{form.guests || "—"}</dd>

            <dt>عدد الساعات</dt>
            <dd>{hours || "—"}</dd>

            <dt>الخدمات المختارة</dt>
            <dd>{selectedTitles.length ? selectedTitles.join("، ") : "—"}</dd>

            <dt>سعر الساعة</dt>
            <dd>{HOURLY_RATE.toLocaleString("en-US")} جنيه</dd>
          </dl>

          <div className="bk-total">
            <span>إجمالي تكلفة حجز القاعة</span>
            <strong>{total.toLocaleString("en-US")} EGP</strong>
          </div>

          <button type="submit" className="bk-submit">
            إرسال طلب الحجز
          </button>

          {lastBooking && (
            <div className="bk-success">
              ✅ تم إرسال طلبك بنجاح.
              <br />
              سيتم إرسال التأكيد لك في رسالة واتساب على الرقم{" "}
              {lastBooking.phone}.
              <br />
              وتم تسجيل الطلب تحت في "طلباتي"، تقدر ترجعله في أي وقت.
            </div>
          )}
        </aside>
      </form>

      <section className="bk-saved">
        <h2>طلباتي</h2>

        {bookings.length === 0 ? (
          <p className="bk-empty">لسه مفيش طلبات. أول ما تبعت طلب هيظهر هنا.</p>
        ) : (
          <div className="bk-saved-grid">
            {bookings.map((b) => (
              <article className="bk-saved-card" key={b.id}>
                <h3>
                  {b.name}
                  <span className="bk-badge">تم الإرسال</span>
                </h3>
                <dl>
                  <dt>الموبايل</dt>
                  <dd>{b.phone}</dd>

                  <dt>تاريخ الفرح</dt>
                  <dd>{b.date}</dd>

                  <dt>وقت البداية</dt>
                  <dd>{b.startTime}</dd>

                  <dt>عدد الساعات</dt>
                  <dd>{b.hours}</dd>

                  <dt>عدد الأشخاص</dt>
                  <dd>{b.guests}</dd>

                  <dt>الخدمات</dt>
                  <dd>{b.services.length ? b.services.join("، ") : "—"}</dd>

                  <dt>الإجمالي</dt>
                  <dd>{b.total.toLocaleString("en-US")} EGP</dd>

                  <dt>تاريخ الطلب</dt>
                  <dd>{b.createdAt}</dd>
                </dl>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
