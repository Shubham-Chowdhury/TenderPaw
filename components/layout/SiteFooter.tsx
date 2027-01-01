import {address,displayPhone,labels,phone} from "@/lib/clinic"

export function SiteFooter({locale}:{locale:string}){
  const as=locale==="as"
  const base="/"+locale
  const t=(en:string,assamese:string)=>as?assamese:en
  const title=(s:string)=>labels[s][as?1:0]
  const links=(items:string[])=>items.map(s=><a href={base+"/"+s} key={s}>{title(s)}</a>)

  return <footer className="site-footer">
    <div className="wrap">
      <div className="footer-grid">
        <div>
          <a href={base} className="brand">TenderPaws<small>Vet Clinic</small></a>
          <p>{address}</p>
          <a className="footer-phone" href={"tel:"+phone}>{displayPhone}</a>
        </div>
        <div className="footer-navs">
          <nav aria-label={t("Clinic information","ক্লিনিকৰ তথ্য")}>
            {links(["about","doctors","services","stories","gallery","journal"])}
          </nav>
          <nav aria-label={t("Help and policies","সহায় আৰু নীতি")}>
            {links(["faq","contact","privacy","terms"])}
            <a href="https://www.instagram.com/tenderpawsghy/" rel="noopener noreferrer" target="_blank">Instagram ↗</a>
          </nav>
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} TenderPaws Vet Clinic · Zoo Road Tiniali, Guwahati
      </div>
    </div>
  </footer>
}
