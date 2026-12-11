export default function InstituteLogo({compact=false,priority}:{compact?:boolean;priority?:boolean}){
  const isHero=priority ?? !compact;
  return <img className={compact?'institute-logo compact':'institute-logo'} src={compact?"/brand/abs-logo-sm.webp":"/brand/abs-logo.webp"} width={compact?44:96} height={compact?44:96} decoding="async" fetchPriority={isHero?'high':undefined} loading={isHero?'eager':'lazy'} alt="مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا"/>;
}
