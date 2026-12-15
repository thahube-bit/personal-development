export const youtubeStart='2026-12-15';

const finance=[
  ['-htMRm5xTls','How money decisions affect your budget','Khan Academy','Connect your daily spending choices with the bigger picture of what you earn, spend, and save.'],
  ['Y6NkoD1xQqE','How much belongs in an emergency fund?','Million Stories Media','Think through which essential expenses your cash buffer would need to cover.'],
  ['nzIAe8WSSqE','Short-, medium-, and long-term financial goals','Khan Academy','Identify which of your goals need money soon and which can be planned over a longer period.'],
  ['k-RTEIaYvAg','Paying yourself first','Khan Academy','Learn how setting savings aside early fits into a monthly budget.'],
  ['CZehGcN4Stg','What is net worth?','Khan Academy','Learn how assets and liabilities come together in a personal balance sheet.'],
  ['6V2z_KtcfP0','Reading a credit card statement','Khan Academy','Identify the statement balance, due date, and minimum payment.'],
  ['XQm3v-15BHI','Monthly payment versus total cost','Khan Academy','Compare offers using their full cost as well as the monthly payment.'],
  ['PvEUj_mRfIo','Tips for getting out of debt','Two Cents','Compare ways to prioritize repayments and track progress.'],
  ['yahEP620480','What is inflation?','Khan Academy','Understand how rising prices affect purchasing power.'],
  ['CBJ3_A5SMsc','Saving and investing','Khan Academy','Learn the differences in risk, liquidity, and time horizon.'],
  ['FAF-rr7zlT0','Secured and unsecured credit','Khan Academy','Learn what collateral means and how it affects a borrowing agreement.'],
  ['Rm6UdfRs3gw','Introduction to compound interest','Khan Academy','Understand the maths behind balances that grow over multiple periods.'],
  ['KnxUcKoxn8o','Insurance basics','Khan Academy','Get an overview of the role insurance plays in household financial planning.'],
  ['htZjYFhfI9A','Calculating savings for financial independence','Khan Academy','See how savings targets can be expressed and checked with numbers.']
];

const engineering=[
  ['XpcCUtYzwy0','How centrifugal pumps work','The Engineering Mindset','Identify the impeller, casing, suction, and discharge on a resort water pump.'],
  ['tq_zlVtZeWc','Reverse osmosis system operation','Technical Training Professionals','Trace the feed, permeate, and reject streams through an RO plant.'],
  ['yEPe7RDtkgo','Variable frequency drives explained','The Engineering Mindset','Understand how a VFD changes motor speed in variable-flow systems.'],
  ['KCiv8IAUkh8','How air handling units work','The Engineering Mindset','Follow the airflow through the filters, coils, dampers, and fans.'],
  ['frnZsE2xKno','The activated sludge process','YouTube','Connect aeration and biological treatment to how the resort STP works.'],
  ['4oRT7PoXSS0','How three-phase electricity works','The Engineering Mindset','Build a clearer picture of the supply used by resort motors and pumps.'],
  ['U8iWNaDuUek','How to read a pump curve','The Engineering Mindset','Relate head and flow to the pump’s operating point.'],
  ['Uv3GfEQhtPE','The basic refrigeration cycle','The Engineering Mindset','Follow heat through the compressor, condenser, expansion device, and evaporator.'],
  ['6TFXO9caqIU','FilmTec reverse osmosis membranes','DuPont','Connect membrane selection to the performance of a desalination system.'],
  ['s4hN7gVb1BE','How a diesel generator works','YouTube','See how the diesel engine and alternator work together to supply power.'],
  ['j61CzVtPEbg','NPSH and pump cavitation explained','YouTube','Understand why suction conditions matter when troubleshooting pumps.'],
  ['0rzQhSXVq60','How chillers work','The Engineering Mindset','Review how chilled water carries heat between a building and its cooling equipment.'],
  ['59HBoIXzX_c','How three-phase induction motors work','The Engineering Mindset','Connect the rotating magnetic field to the equipment these motors drive.'],
  ['UzHJWNL2OtM','How cooling towers work','The Engineering Mindset','Understand how condenser water rejects heat through evaporation.']
];

export function youtubePicks(day){
  const number=Math.max(0,(Date.parse(day)-Date.parse(youtubeStart))/86400000)||0;
  return [
    ['finance','Personal finance','money',finance],
    ['engineering','Resort engineering','money-investments',engineering]
  ].map(([key,category,icon,catalog])=>{
    const [id,title,channel,description]=catalog[number%catalog.length];
    return {key,category,icon,id,title,channel,description};
  });
}
