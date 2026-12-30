export const phone = "+916026825530"
export const displayPhone = "+91 60268 25530"
export const address = "House No. 20, R.G. Baruah Road, Hriday Ranjan Path, Zoo Road Tiniali, Guwahati, Assam 781003"
export const directions = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("TenderPaws Vet Clinic, " + address)
export const origin = process.env.APP_ORIGIN || "http://127.0.0.1:3100"
export const locales = process.env.ASSAMESE_APPROVED === "true" ? ["en","as"] : ["en"]
export const sections = ["about","doctors","services","stories","journal","gallery","faq","contact","appointments","privacy","terms"]
export const labels:Record<string,string[]> = {
  about:["About the clinic","ক্লিনিকৰ বিষয়ে"], doctors:["Our doctors","আমাৰ চিকিৎসকসকল"],
  services:["Services","সেৱাসমূহ"], stories:["Patient stories","ৰোগীৰ কাহিনী"],
  journal:["Pet care journal","পোহনীয়া জন্তুৰ যত্ন"], gallery:["Gallery","ছবি"],
  faq:["Questions","প্ৰশ্ন"], contact:["Contact & directions","যোগাযোগ আৰু পথ"],
  appointments:["Request a visit","সাক্ষাতৰ অনুৰোধ"], privacy:["Privacy","গোপনীয়তা"], terms:["Terms","চৰ্তাৱলী"]
}
export const ist = (date:number) => new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(new Date(date))
