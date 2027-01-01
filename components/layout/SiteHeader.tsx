import Link from "next/link"
import {MobileMenu} from "@/app/mobile-menu"
import {TenderPawsLogoEmblem} from "@/components/welcome/WelcomeDecor"
import {labels,locales} from "@/lib/clinic"
import {LanguageSwitcher,NavLink} from "./NavLink"

export function SiteHeader({locale}:{locale:string}){
  const as=locale==="as"
  const base="/"+locale
  const t=(en:string,assamese:string)=>as?assamese:en
  const title=(s:string)=>labels[s][as?1:0]
  const desktopItems=["about","services","doctors","journal","contact"]
  const mobileItems=["about","services","doctors","journal","faq","contact","appointments"]

  return <>
    <a className="skip" href="#main">{t("Skip to content","মূল বিষয়লৈ যাওক")}</a>
    <header className="site-header">
      <div className="wrap">
        <a href={base} className="brand clinic-brand">
          <TenderPawsLogoEmblem className="clinic-brand-paw"/>
          <span className="clinic-brand-text">TenderPaws</span>
        </a>
        <nav className="desktop-nav" aria-label={t("Main navigation","মূল নেভিগেচন")}>
          {desktopItems.map(s=><NavLink href={base+"/"+s} key={s}>{title(s)}</NavLink>)}
        </nav>
        <div className="links">
          {locales.length>1&&<LanguageSwitcher as={as}/>}
          <div className="desktop-only">
            <Link className="btn" href="/book">{title("appointments")} <span aria-hidden>↗</span></Link>
          </div>
          <MobileMenu label={t("Menu","মেনু")} closeLabel={t("Close","বন্ধ কৰক")}>
            {mobileItems.map(s=><NavLink href={s==="appointments"?"/book":base+"/"+s} key={s}>{title(s)}</NavLink>)}
          </MobileMenu>
        </div>
      </div>
    </header>
  </>
}