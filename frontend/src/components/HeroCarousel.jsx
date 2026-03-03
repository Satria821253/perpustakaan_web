import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { useRef } from 'react';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

const slides = [
  { image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1920&q=80' },
  { image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1920&q=80' },
  { image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1920&q=80' }
];

export default function HeroCarousel() {
  const swiperRef = useRef(null);

  return (
    <section className="lp-hero" style={{ marginTop: 0, paddingTop: 0 }}>
      <Swiper
        modules={[Autoplay, Pagination, Navigation]}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        loop={true}
        speed={800}
        slidesPerView={1}
        style={{ height: '100%' }}
        onSwiper={(swiper) => (swiperRef.current = swiper)}
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index}>
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
              <img src={slide.image} alt="Carousel" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)' }}/>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
      <button 
        className="swiper-button-prev" 
        onClick={() => swiperRef.current?.slidePrev()}
        style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', zIndex: 10 }}
      >
        <FontAwesomeIcon icon={faArrowLeft} style={{ fontSize: 32 }} />
      </button>
      <button 
        className="swiper-button-next" 
        onClick={() => swiperRef.current?.slideNext()}
        style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', zIndex: 10 }}
      >
        <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 32 }} />
      </button>
    </section>
  );
}
