import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import heroVideo from "../assets/video/hall.mp4";
import "../styles/home.css";

gsap.registerPlugin(ScrollTrigger);

const services = [
  {
    title: "قاعات الأفراح",
    description:
      "قاعات مجهزة لاستقبال المناسبات والأفراح، بسعة تصل إلى 500 شخص.",
  },
  {
    title: "البوفيه",
    description:
      "تجهيز وتقديم الطعام للضيوف، مع خيارات متنوعة تناسب كل مناسبة.",
  },
  {
    title: "جلسات التصوير",
    description: "توفير جلسات تصوير احترافية للعروسين.",
  },
  {
    title: "تنظيم الحفلات",
    description: "الاهتمام بتجهيز وتنظيم كل تفاصيل المناسبة.",
  },
  {
    title: "الإضاءة والصوت",
    description: "تجهيزات صوت وإضاءة مناسبة للأجواء الاحتفالية.",
  },
];

export default function Home() {
  const stageRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.pause();

    // iOS بيسمح بالتحكم في الفيديو بعد أول لمسة للشاشة
    const unlockVideo = () => {
      video
        .play()
        .then(() => video.pause())
        .catch(() => {});
    };
    document.addEventListener("touchstart", unlockVideo, { once: true });

    const proxy = { t: 0 };

    // نعمل seek بس لما الـ seek اللي قبله يخلص، عشان الموبايل ما يعلقش
    const setVideoTime = () => {
      if (!video.duration || Number.isNaN(video.duration)) return;
      if (video.seeking) return;
      const target = proxy.t * video.duration;
      if (Math.abs(video.currentTime - target) < 0.05) return;
      video.currentTime = target;
    };

    video.addEventListener("loadeddata", setVideoTime);
    video.addEventListener("seeked", setVideoTime);
    const onMetaLoaded = () => ScrollTrigger.refresh();
    video.addEventListener("loadedmetadata", onMetaLoaded);

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 641px)",
        isMobile: "(max-width: 640px)",
      },
      (context) => {
        const { isMobile } = context.conditions;

        // قيم الحركة بتختلف حسب حجم الشاشة
        const moveX = isMobile ? "0vw" : "-30vw";
        const moveY = isMobile ? "-26vh" : "-36vh";
        const endScale = isMobile ? 0.6 : 0.5;

        gsap.set(".hero-subtitle", { autoAlpha: 0 });
        gsap.set(".hero-title", { clipPath: "inset(0 0 0 100%)" });
        gsap.set(".scene-services", { autoAlpha: 0 });
        gsap.set(".scene-booking", { autoAlpha: 0 });
        gsap.set(".service-card", { autoAlpha: 0, y: 120 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stageRef.current,
            start: "top top",
            end: "+=400%",
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        tl
          // 1) الاسم يتكتب من اليمين
          .to(".hero-title", { clipPath: "inset(0 0 0 0)", duration: 2 })
          .to(".hero-subtitle", { autoAlpha: 1, duration: 0.6 }, "-=0.2")
          .to({}, { duration: 0.6 })

          // 2) الاسم يتشد لفوق (ولليسار على الكمبيوتر)، والتعتيم يزيد
          .to(".hero-content", {
            x: moveX,
            y: moveY,
            scale: endScale,
            duration: 2,
          })
          .to(".hero-overlay", { opacity: 0.6, duration: 2 }, "<")

          // 3) الخدمات تطلع من الفيديو
          .to(".scene-services", { autoAlpha: 1, duration: 0.5 })
          .to(
            ".service-card",
            {
              autoAlpha: 1,
              y: 0,
              stagger: 0.25,
              duration: 2,
              ease: "power2.out",
            },
            "<0.2",
          )
          .to({}, { duration: 3 })

          // 4) الخدمات تختفي والحجز يظهر
          .to(".scene-services", { autoAlpha: 0, y: -80, duration: 1.5 })
          .fromTo(
            ".scene-booking",
            { autoAlpha: 0, y: 80 },
            { autoAlpha: 1, y: 0, duration: 1.5 },
            "<",
          );

        // الفيديو كله بيتوزع على طول مدة الـ Scroll
        tl.to(
          proxy,
          { t: 1, duration: tl.duration(), onUpdate: setVideoTime },
          0,
        );

        setVideoTime();
      },
    );

    return () => {
      document.removeEventListener("touchstart", unlockVideo);
      video.removeEventListener("loadeddata", setVideoTime);
      video.removeEventListener("seeked", setVideoTime);
      video.removeEventListener("loadedmetadata", onMetaLoaded);
      mm.revert();
    };
  }, []);

  return (
    <main>
      <section className="stage" ref={stageRef} translate="no">
        <video
          ref={videoRef}
          className="hero-video"
          src={heroVideo}
          muted
          playsInline
          preload="auto"
        />
        <div className="hero-overlay" />

        <div className="hero-content">
          <h1 className="hero-title">وادي الملوك</h1>
          <p className="hero-subtitle">WADI AL MOLOOK</p>
        </div>

        <div className="scene-services">
          <header className="services-header">
            <h2>نصنع لكم ليلة لا تُنسى</h2>
            <p>
              نقدم لكم تجربة متكاملة لتنظيم ليلة زفاف استثنائية، مع الاهتمام
              بأدق التفاصيل لتصبح مناسبتكم ذكرى لا تُنسى.
            </p>
          </header>

          <div className="services-grid">
            {services.map((service) => (
              <article className="service-card" key={service.title}>
                <h3 className="service-title">{service.title}</h3>
                <p className="service-desc">{service.description}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="scene-booking">
          <h2>اجعل ليلتك القادمة ذكرى لا تُنسى</h2>
          <Link to="/booking" className="booking-btn">
            احجز قاعتك الآن
          </Link>
        </div>
      </section>
    </main>
  );
}
