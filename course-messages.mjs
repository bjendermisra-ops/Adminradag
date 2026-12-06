const temple={hi:'श्री श्री राधा कृष्ण चंद्र मंदिर',en:'Shree Shree Radha Krishna Chandra Mandir',mr:'श्री श्री राधा कृष्ण चंद्र मंदिर'};
export function languageOf(r){return Object.hasOwn(temple,r.messageLanguage)?r.messageLanguage:'hi'}
export function courseName(r,course={}){
  const lang=languageOf(r), level=r.courseLevel??course.level;
  return [r.courseTitle||course.title,Number(level)>0?(lang==='en'?'Level ': 'स्तर ')+level:''].filter(Boolean).join(' · ');
}
export function receipt(r,course){
  const lang=languageOf(r),title=courseName(r,course);
  return {hi:`हरे कृष्ण ${r.name}!\n“${title}” के लिए आपका पंजीकरण प्राप्त हुआ है। मंदिर की ओर से आपको कोर्स की आरंभ तिथि एवं समय सूचित किया जाएगा।`,
    en:`Hare Krishna, ${r.name}!\nWe have received your registration for “${title}”. The temple will inform you of the course start date and time.`,
    mr:`हरे कृष्ण ${r.name}!\n“${title}” साठी आपली नोंदणी मिळाली आहे. अभ्यासक्रम सुरू होण्याची तारीख आणि वेळ मंदिराकडून आपल्याला कळवली जाईल.`}[lang]+'\n\n'+temple[lang];
}
export function passMessage(r,course){
  const lang=languageOf(r),title=courseName(r,course);
  const strings={hi:['आपकी सीट पक्की है','बैच','आरंभ तिथि','समय','प्रवेश पास','मंदिर सूचित करेगा'],en:['Your seat is confirmed','Batch','Start date','Time','Entry pass','To be announced by the temple'],mr:['आपली जागा निश्चित झाली आहे','तुकडी','आरंभ दिनांक','वेळ','प्रवेश पास','मंदिराकडून कळवले जाईल']}[lang];
  return [strings[0]+' · '+title,r.name,...[r.batchId,r.batchDate,r.batchTime,r.passCode].map((v,i)=>strings[i+1]+': '+(v||strings[5])),temple[lang]].join('\n');
}
