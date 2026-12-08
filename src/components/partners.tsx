import Image from "next/image";

/** Partnerleiste (weiße Logos auf Schwarz) – Startseite oben, Anmeldeformular */
export const PARTNERS_TEXT = "School of Racing, KOS Klima, UNZER, billiger.de, ox8 Corporate Finance, COVADO, ROHDE BAIER, Motorworld Inn, e4Qualification, Hockenheimring und MARKTFORM";

export function PartnerStrip({ label = "Möglich gemacht von unseren Partnern" }: { label?: string }) {
  return (
    <section aria-label="Partner" className="mb-10 border border-line bg-[#050505] px-6 py-7">
      <p className="mb-6 text-center font-display text-xs uppercase tracking-[0.22em] text-gold">{label}</p>
      <div className="mb-7 flex flex-col items-center gap-3 border-b border-line pb-7">
        <span className="font-display text-[11px] uppercase tracking-[0.22em] text-dim">Hauptsponsor</span>
        <a href="https://kosklima.de" target="_blank" rel="noopener noreferrer" className="group"><Image src="/images/kos-klima.png" alt="KOS Klima" width={212} height={36} className="h-9 w-auto opacity-95 transition-opacity group-hover:opacity-100" /></a>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-7">
        <a href="https://www.school-of-racing.de" target="_blank" rel="noopener noreferrer" className="group"><Image src="/images/school-of-racing.png" alt="School of Racing" width={49} height={40} unoptimized className="h-10 w-auto opacity-85 transition-opacity group-hover:opacity-100" /></a>
        <a href="https://www.unzer.com/de/" target="_blank" rel="noopener noreferrer" className="group"><Image src="/images/unzer.png" alt="UNZER" width={97} height={22} className="h-[22px] w-auto opacity-85 transition-opacity group-hover:opacity-100" /></a>
        <a href="https://www.billiger.de" target="_blank" rel="noopener noreferrer" className="group"><Image src="/images/billiger.png" alt="billiger.de" width={79} height={26} className="h-[26px] w-auto opacity-85 transition-opacity group-hover:opacity-100" /></a>
        <a href="https://ox8-cf.com" target="_blank" rel="noopener noreferrer" className="group"><Image src="/images/ox8.png" alt="ox8 Corporate Finance" width={54} height={34} className="h-[34px] w-auto opacity-85 transition-opacity group-hover:opacity-100" /></a>
        <a href="https://covado.de/" target="_blank" rel="noopener noreferrer" className="group"><Image src="/images/covado.png" alt="COVADO Trusted Advisor" width={108} height={30} className="h-[30px] w-auto opacity-85 transition-opacity group-hover:opacity-100" /></a>
        <a href="https://rohdebaier.de/" target="_blank" rel="noopener noreferrer" className="group"><Image src="/images/rohde-baier.png" alt="ROHDE BAIER" width={152} height={16} className="h-[16px] w-auto opacity-85 transition-opacity group-hover:opacity-100" /></a>
        <a href="https://hockenheimring.motorworld-inn.de/" target="_blank" rel="noopener noreferrer" className="group"><Image src="/images/motorworld-inn.png" alt="Motorworld Inn Hockenheimring" width={53} height={40} unoptimized className="h-[40px] w-auto opacity-85 transition-opacity group-hover:opacity-100" /></a>
        <a href="https://e4qualification.com/" target="_blank" rel="noopener noreferrer" className="group"><Image src="/images/e4qualification.png" alt="e4Qualification" width={122} height={26} className="h-[26px] w-auto opacity-85 transition-opacity group-hover:opacity-100" /></a>
        <a href="https://www.hockenheimring.de/" target="_blank" rel="noopener noreferrer" className="group"><Image src="/images/hockenheimring.png" alt="Hockenheimring" width={144} height={26} className="h-[26px] w-auto opacity-85 transition-opacity group-hover:opacity-100" /></a>
        <a href="https://marktform.com/" target="_blank" rel="noopener noreferrer" className="group"><Image src="/images/marktform.png" alt="MARKTFORM" width={139} height={25} className="h-[25px] w-auto opacity-85 transition-opacity group-hover:opacity-100" /></a>
      </div>
    </section>
  );
}
