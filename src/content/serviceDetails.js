export const SERVICE_DETAILS = {
  en: {
    "oil-change": {
      signs: [
        "The service reminder or oil warning appears.",
        "The oil level drops between checks.",
        "The engine sounds louder or feels rough.",
        "You do not know when the oil and filter were last changed.",
      ],
      process: [
        { title: "Use the right oil", body: "We check the oil grade and specification required for your engine. The correct oil matters for lubrication, temperature control and long engine life." },
        { title: "Change the oil and filter", body: "The old oil is drained, the filter is replaced and the engine is filled to the correct level. We also look for signs of leaks around the engine." },
        { title: "Check the basics", body: "We check key fluid levels and carry out a visual safety check. If we find another issue, we explain it before any extra work starts." },
      ],
      safety: "If the red oil pressure light stays on, switch off the engine as soon as it is safe. Do not keep driving if the engine is knocking or losing oil quickly.",
      faq: [
        { question: "How often should engine oil be changed?", answer: "Follow the service schedule or service indicator for your car. Driving conditions, short trips, heavy traffic and engine type can affect the interval." },
        { question: "Which engine oil will you use?", answer: "We choose oil that meets the grade and specification required by the vehicle maker. We can explain the option before the service." },
        { question: "Is topping up the oil enough?", answer: "A top-up corrects the level but does not replace a full oil and filter change. If the level keeps falling, the cause should also be checked." },
      ],
    },
    "brake-repairs": {
      signs: [
        "Squealing, scraping or grinding when braking.",
        "The brake pedal feels soft, low or harder than normal.",
        "The steering wheel or pedal shakes when you brake.",
        "The car pulls to one side or takes longer to stop.",
      ],
      process: [
        { title: "Inspect the braking system", body: "We check the pads, discs, fluid level and visible brake parts. We also look for uneven wear, leaks and heat damage." },
        { title: "Find what needs attention", body: "Brake noise does not always mean the same repair. We confirm whether the issue comes from pads, discs, fluid, a sticking part or another cause." },
        { title: "Explain the repair", body: "We show you what needs to be replaced or repaired and agree the work first. The brakes are checked again after the repair." },
      ],
      safety: "Stop driving if the brake pedal sinks, braking power drops, a red brake warning stays on or you hear heavy grinding. Arrange recovery or collection instead.",
      faq: [
        { question: "Does brake noise always mean I need new pads?", answer: "No. Noise can come from worn pads, damaged discs, dust, glazing or a part that is not moving freely. An inspection shows the real cause." },
        { question: "Do brake discs always need replacing with the pads?", answer: "Not always. Disc condition, thickness and wear decide whether they can stay in service. We check them before recommending replacement." },
        { question: "Why is brake fluid checked?", answer: "Brake fluid transfers pedal force through the system. Low, leaking or old fluid can affect braking and may point to another problem." },
      ],
    },
    "engine-diagnostics": {
      signs: [
        "The check engine light or another warning light is on.",
        "The engine is hard to start, stalls or runs unevenly.",
        "The car has lost power or uses more fuel than usual.",
        "A fault returns after the warning light was cleared.",
      ],
      process: [
        { title: "Read the vehicle data", body: "We connect diagnostic equipment to read stored fault codes and live information from the vehicle systems." },
        { title: "Test the likely cause", body: "A fault code is a clue, not a final answer. We check the related sensor, wiring, air, fuel or mechanical system before recommending a part." },
        { title: "Give you a clear next step", body: "We explain what the tests found, what still needs checking and which repair should come first. Work only starts after you approve it." },
      ],
      safety: "Stop and switch off the engine if a warning light is flashing, the engine is overheating, the oil pressure light is on, or the car is shaking badly. Ask us before driving it further.",
      faq: [
        { question: "Is a code scan the same as a full diagnosis?", answer: "No. A scan shows where the system noticed a problem. Testing is still needed to find the failed part or the condition that caused the code." },
        { question: "Can you just clear the warning light?", answer: "The light can be cleared, but it may return if the fault is still present. It is better to understand the cause before resetting it." },
        { question: "Can every fault be found with a computer?", answer: "No. Diagnostic equipment is useful, but some faults need visual checks, electrical testing, pressure tests or a road test." },
      ],
    },
    "battery-replacement": {
      signs: [
        "The engine turns slowly or only makes a clicking sound.",
        "The car needs repeated jump-starts.",
        "Lights become weak or electrical systems reset.",
        "The battery warning light appears while driving.",
      ],
      process: [
        { title: "Test the battery", body: "We check battery condition and voltage instead of replacing it based only on age or a no-start complaint." },
        { title: "Check the charging system", body: "A weak alternator, loose terminal or electrical drain can look like a bad battery. We check the connections and charging output." },
        { title: "Fit the correct type", body: "If replacement is needed, the battery must match the vehicle size, power needs and system type. Some vehicles also need battery registration or a system reset." },
      ],
      safety: "Do not touch or charge a battery that is swollen, leaking, very hot or giving off a strong smell. Keep sparks and flames away and ask for help.",
      faq: [
        { question: "Does a jump-start mean the battery is bad?", answer: "Not always. The battery may be discharged because of a light left on, a charging fault or an electrical drain. Testing helps separate these causes." },
        { question: "Why do batteries struggle in hot weather?", answer: "High heat speeds up battery wear and can shorten its useful life. Regular checks can find a weak battery before it leaves the car unable to start." },
        { question: "Can any battery with the same size be fitted?", answer: "No. Capacity, starting power, terminal position and battery technology must suit the car. Start-stop vehicles may need a specific battery type." },
      ],
    },
    "tyres-wheels": {
      signs: [
        "The tread is low, cracked or wearing unevenly.",
        "The steering wheel shakes at certain speeds.",
        "The car pulls to one side on a level road.",
        "A tyre keeps losing pressure or has visible damage.",
      ],
      process: [
        { title: "Check tyre condition", body: "We inspect tread, sidewalls, pressure and visible damage. Uneven wear can point to pressure, alignment or suspension problems." },
        { title: "Balance the wheels", body: "If vibration is linked to wheel balance, the wheel and tyre are measured and small weights are fitted in the correct positions." },
        { title: "Check wheel alignment", body: "Alignment checks show whether the wheels point at the correct angles. Adjustment can help stop pulling and reduce uneven tyre wear." },
      ],
      safety: "Do not drive on a tyre with a bulge, deep cut, exposed cords or fast pressure loss. Fit the spare if it is safe to do so, or arrange recovery.",
      faq: [
        { question: "What is the difference between balancing and alignment?", answer: "Balancing corrects weight around each wheel. Alignment corrects the angles of the wheels. They solve different causes of vibration, pulling and wear." },
        { question: "Should tyres be replaced in pairs?", answer: "It depends on tyre condition, tread difference and the vehicle drive system. We can check all four tyres and explain the safest option." },
        { question: "What tyre pressure should I use?", answer: "Use the pressure listed by the vehicle maker, usually shown on the door opening or in the handbook. The number on the tyre sidewall is not the normal setting." },
      ],
    },
    suspension: {
      signs: [
        "Knocking or clunking over bumps.",
        "The car keeps bouncing after a bump.",
        "Tyres are wearing unevenly.",
        "Steering feels loose, unstable or pulls to one side.",
      ],
      process: [
        { title: "Inspect suspension and steering parts", body: "We check shocks, springs, bushes, arms, joints and visible steering parts for wear, damage and movement." },
        { title: "Separate the noise from the cause", body: "A noise can travel through the body of the car. We check nearby parts so the repair is based on the fault, not only where the sound seems to come from." },
        { title: "Plan the repair", body: "We explain which parts need attention now and which can be monitored. Wheel alignment may be checked after work that changes suspension position." },
      ],
      safety: "Stop driving if the steering becomes very loose, the car pulls strongly, a spring is broken or a wheel has clear unwanted movement. These faults can affect control.",
      faq: [
        { question: "Do worn shock absorbers only affect comfort?", answer: "No. They can also affect tyre contact, braking stability and vehicle control, especially on rough roads or during sudden movement." },
        { question: "Will suspension work need wheel alignment?", answer: "Some repairs change wheel position and should be followed by an alignment check. We will tell you if it applies to the work on your car." },
        { question: "Can a suspension noise be diagnosed without replacing parts?", answer: "Often, yes. A physical inspection can find loose joints, worn bushes, damaged mounts or other movement before parts are approved." },
      ],
    },
    roadworthy: {
      signs: [
        "You are buying a used car and want a basic condition check.",
        "You are preparing for a long trip or vehicle test.",
        "The car has a new noise, warning light or fluid leak.",
        "You want a repair list sorted by safety and urgency.",
      ],
      process: [
        { title: "Carry out a visual check", body: "We look at tyres, brakes, lights, fluids, visible leaks and accessible parts under the bonnet and vehicle." },
        { title: "Check the reported problem", body: "Tell us about any warning light, noise or change in driving. This helps us focus the inspection on what you have noticed." },
        { title: "Explain the findings", body: "We separate safety items from maintenance and optional work. A visual inspection cannot reveal every hidden fault, and we will say when more testing is needed." },
      ],
      safety: "If we find a fault that may affect steering, braking, tyres or engine safety, we will explain why the car should not be driven until it is repaired.",
      faq: [
        { question: "Is this an official vehicle test certificate?", answer: "No. It is a workshop inspection to help find faults before a repair, purchase, trip or official test. It does not replace an inspection required by the authorities." },
        { question: "Can an inspection find every hidden problem?", answer: "No. Some faults only appear under certain driving conditions or need dismantling, scanning or specialist testing. We explain the limits of the check." },
        { question: "Can you inspect a car before I buy it?", answer: "We can carry out a practical workshop check and report what is visible or found during testing. The result helps you ask better questions before deciding." },
      ],
    },
    "air-conditioning": {
      signs: [
        "The air is not cold or takes too long to cool.",
        "Cooling becomes weak while the car is stopped.",
        "Airflow is low even when the fan is high.",
        "There is a bad smell, unusual noise or water inside the cabin.",
      ],
      process: [
        { title: "Check temperature and airflow", body: "We test vent temperature, fan operation and airflow. A blocked cabin filter or fan fault can reduce cooling even when refrigerant is present." },
        { title: "Check the AC system", body: "We inspect operating pressures, visible leak signs, compressor operation and related electrical controls." },
        { title: "Repair the cause", body: "Adding refrigerant is not the answer to every AC fault. We explain whether the system needs leak repair, an electrical fix, a filter or another part." },
      ],
      safety: "AC faults are usually a comfort issue, but steam, engine overheating or a high temperature warning is different. Stop safely and switch off the engine if that happens.",
      faq: [
        { question: "Does weak cooling always mean the AC needs gas?", answer: "No. Low refrigerant is one cause, but weak airflow, a leak, fan trouble, a sensor fault or compressor problems can give similar symptoms." },
        { question: "Why does the AC smell bad?", answer: "A dirty cabin filter, moisture around the evaporator or debris in the air path can cause smells. The source should be checked before treatment." },
        { question: "Why does the AC cool while driving but not when stopped?", answer: "Airflow across the condenser changes when the car stops. A fan, pressure or cooling-system issue may become more noticeable at idle." },
      ],
    },
  },
  ar: {
    "oil-change": {
      signs: [
        "ظهور تنبيه الصيانة أو تحذير الزيت.",
        "انخفاض مستوى الزيت بين كل فحص وآخر.",
        "ارتفاع صوت المحرك أو عمله بشكل غير منتظم.",
        "عدم معرفة موعد آخر تغيير للزيت والفلتر.",
      ],
      process: [
        { title: "اختيار الزيت المناسب", body: "نتحقق من درجة الزيت والمواصفات المطلوبة لمحرك سيارتك. الزيت الصحيح مهم للتشحيم والتحكم في الحرارة والمحافظة على المحرك." },
        { title: "تغيير الزيت والفلتر", body: "نفرغ الزيت القديم ونستبدل الفلتر ونملأ المحرك إلى المستوى الصحيح. كما نبحث عن أي علامات تسرب حول المحرك." },
        { title: "فحص الأمور الأساسية", body: "نفحص مستويات السوائل الأساسية ونجري فحص سلامة بصرياً. إذا وجدنا مشكلة أخرى، نشرحها لك قبل بدء أي عمل إضافي." },
      ],
      safety: "إذا بقي ضوء ضغط الزيت الأحمر مشتعلاً، أوقف المحرك عندما يكون ذلك آمناً. لا تواصل القيادة إذا صدر صوت طرق من المحرك أو كان الزيت يتسرب بسرعة.",
      faq: [
        { question: "متى يجب تغيير زيت المحرك؟", answer: "اتبع جدول الصيانة أو مؤشر الخدمة الخاص بسيارتك. قد تختلف المدة حسب نوع المحرك وكثرة الرحلات القصيرة والازدحام وظروف الاستخدام." },
        { question: "ما نوع الزيت الذي ستستخدمونه؟", answer: "نختار زيتاً يطابق الدرجة والمواصفات المطلوبة من الشركة المصنعة للسيارة، ونوضح لك الخيار قبل الصيانة." },
        { question: "هل إضافة الزيت تكفي بدلاً من تغييره؟", answer: "إضافة الزيت تصحح المستوى فقط، لكنها لا تغني عن تغيير الزيت والفلتر. إذا استمر المستوى في الانخفاض، يجب فحص السبب أيضاً." },
      ],
    },
    "brake-repairs": {
      signs: [
        "صوت صفير أو احتكاك أو طحن عند الضغط على المكابح.",
        "دواسة المكابح لينة أو منخفضة أو أقسى من المعتاد.",
        "اهتزاز المقود أو الدواسة أثناء الكبح.",
        "انحراف السيارة إلى جهة أو زيادة مسافة التوقف.",
      ],
      process: [
        { title: "فحص نظام المكابح", body: "نفحص الفحمات والأقراص ومستوى سائل المكابح والأجزاء الظاهرة، ونبحث عن التآكل غير المتساوي أو التسرب أو آثار الحرارة." },
        { title: "تحديد سبب المشكلة", body: "صوت المكابح لا يعني دائماً نفس الإصلاح. نتحقق إن كان السبب من الفحمات أو الأقراص أو السائل أو جزء عالق أو سبب آخر." },
        { title: "شرح الإصلاح", body: "نوضح لك ما يحتاج إلى تبديل أو إصلاح ونتفق على العمل أولاً. ثم نعيد فحص المكابح بعد الإصلاح." },
      ],
      safety: "توقف عن القيادة إذا هبطت دواسة المكابح أو ضعفت قوة الكبح أو بقي ضوء تحذير المكابح الأحمر مشتعلاً أو سمعت صوت طحن قوي. اطلب سحب السيارة أو استلامها.",
      faq: [
        { question: "هل صوت المكابح يعني دائماً تبديل الفحمات؟", answer: "لا. قد يأتي الصوت من فحمات متآكلة أو أقراص متضررة أو غبار أو تلميع السطح أو جزء لا يتحرك بحرية. الفحص يحدد السبب." },
        { question: "هل يجب تبديل الأقراص مع الفحمات دائماً؟", answer: "ليس دائماً. نقرر حسب حالة القرص وسماكته وطريقة تآكله، ونفحصه قبل اقتراح التبديل." },
        { question: "لماذا يتم فحص سائل المكابح؟", answer: "ينقل سائل المكابح ضغط الدواسة داخل النظام. انخفاضه أو تسربه أو تقادمه قد يؤثر في الكبح وقد يشير إلى مشكلة أخرى." },
      ],
    },
    "engine-diagnostics": {
      signs: [
        "ظهور ضوء فحص المحرك أو ضوء تحذير آخر.",
        "صعوبة تشغيل المحرك أو توقفه أو عمله بشكل غير منتظم.",
        "ضعف قوة السيارة أو زيادة استهلاك الوقود.",
        "عودة العطل بعد مسح ضوء التحذير.",
      ],
      process: [
        { title: "قراءة بيانات السيارة", body: "نوصل جهاز الفحص لقراءة رموز الأعطال المحفوظة والبيانات المباشرة من أنظمة السيارة." },
        { title: "اختبار السبب المحتمل", body: "رمز العطل دليل وليس جواباً نهائياً. نفحص الحساس أو الأسلاك أو نظام الهواء أو الوقود أو الجزء الميكانيكي المرتبط قبل اقتراح تبديل قطعة." },
        { title: "توضيح الخطوة التالية", body: "نشرح ما ظهر في الاختبارات وما يحتاج إلى فحص إضافي وأي إصلاح يجب أن يبدأ أولاً. لا يبدأ العمل قبل موافقتك." },
      ],
      safety: "توقف وأطفئ المحرك إذا كان ضوء التحذير يومض أو ارتفعت حرارة المحرك أو ظهر ضوء ضغط الزيت أو اهتزت السيارة بقوة. اسألنا قبل مواصلة القيادة.",
      faq: [
        { question: "هل قراءة رمز العطل تعتبر تشخيصاً كاملاً؟", answer: "لا. يوضح الرمز المكان الذي اكتشف فيه النظام مشكلة، لكن يلزم إجراء اختبارات لمعرفة القطعة التالفة أو السبب الفعلي." },
        { question: "هل يمكن مسح ضوء التحذير فقط؟", answer: "يمكن مسح الضوء، لكنه قد يعود إذا بقي العطل. الأفضل معرفة السبب قبل إعادة ضبطه." },
        { question: "هل يكشف الكمبيوتر كل الأعطال؟", answer: "لا. بعض الأعطال تحتاج إلى فحص بصري أو اختبار كهربائي أو اختبار ضغط أو تجربة قيادة إلى جانب فحص الكمبيوتر." },
      ],
    },
    "battery-replacement": {
      signs: [
        "دوران المحرك ببطء أو سماع صوت نقر فقط.",
        "الحاجة إلى تشغيل السيارة بالاشتراك أكثر من مرة.",
        "ضعف الإضاءة أو إعادة ضبط الأنظمة الكهربائية.",
        "ظهور ضوء البطارية أثناء القيادة.",
      ],
      process: [
        { title: "فحص البطارية", body: "نفحص حالة البطارية وجهدها بدلاً من تبديلها اعتماداً على عمرها أو مشكلة التشغيل فقط." },
        { title: "فحص نظام الشحن", body: "قد يشبه ضعف الدينمو أو ارتخاء التوصيلات أو وجود سحب كهربائي عطل البطارية. لذلك نفحص التوصيلات وعملية الشحن." },
        { title: "تركيب النوع الصحيح", body: "إذا لزم التبديل، يجب أن تناسب البطارية حجم السيارة واحتياجها الكهربائي ونوع نظامها. بعض السيارات تحتاج أيضاً إلى تسجيل البطارية أو إعادة ضبط النظام." },
      ],
      safety: "لا تلمس أو تشحن بطارية منتفخة أو متسربة أو شديدة الحرارة أو ذات رائحة قوية. أبعد الشرر واللهب واطلب المساعدة.",
      faq: [
        { question: "هل نجاح التشغيل بالاشتراك يعني أن البطارية تالفة؟", answer: "ليس دائماً. قد تكون البطارية فارغة بسبب ضوء بقي مشتعلاً أو عطل في الشحن أو سحب كهربائي. الفحص يفرق بين هذه الأسباب." },
        { question: "لماذا تتأثر البطاريات بالطقس الحار؟", answer: "تسرع الحرارة العالية تآكل البطارية وقد تقصر عمرها. يساعد الفحص على اكتشاف ضعفها قبل أن تتوقف السيارة عن التشغيل." },
        { question: "هل يمكن تركيب أي بطارية بالحجم نفسه؟", answer: "لا. يجب أن تناسب السعة وقوة التشغيل ومكان الأقطاب وتقنية البطارية السيارة. سيارات التوقف والتشغيل قد تحتاج نوعاً محدداً." },
      ],
    },
    "tyres-wheels": {
      signs: [
        "نقشة الإطار منخفضة أو متشققة أو تتآكل بشكل غير متساو.",
        "اهتزاز المقود عند سرعات معينة.",
        "انحراف السيارة إلى جهة على طريق مستو.",
        "فقدان إطار للهواء باستمرار أو وجود ضرر ظاهر.",
      ],
      process: [
        { title: "فحص حالة الإطارات", body: "نفحص النقشة والجوانب والضغط والأضرار الظاهرة. قد يدل التآكل غير المتساوي على مشكلة في الضغط أو الميزان أو نظام التعليق." },
        { title: "ترصيص العجلات", body: "إذا كان الاهتزاز مرتبطاً بالترصيص، نقيس العجلة والإطار ونركب أوزاناً صغيرة في الأماكن الصحيحة." },
        { title: "فحص ميزان العجلات", body: "يوضح الفحص إن كانت زوايا العجلات صحيحة. يساعد الضبط على تقليل الانحراف والتآكل غير المتساوي." },
      ],
      safety: "لا تقد السيارة على إطار فيه انتفاخ أو قطع عميق أو أسلاك ظاهرة أو فقدان سريع للهواء. استخدم الإطار الاحتياطي إذا كان ذلك آمناً أو اطلب سحب السيارة.",
      faq: [
        { question: "ما الفرق بين الترصيص وميزان العجلات؟", answer: "الترصيص يوزع الوزن حول كل عجلة. أما الميزان فيصحح زوايا العجلات. يعالج كل منهما أسباباً مختلفة للاهتزاز والانحراف والتآكل." },
        { question: "هل يجب تبديل الإطارات على شكل زوج؟", answer: "يعتمد ذلك على حالتها والفرق في عمق النقشة ونظام دفع السيارة. نفحص الإطارات الأربعة ونوضح الخيار الأكثر أماناً." },
        { question: "ما ضغط الهواء المناسب؟", answer: "استخدم الضغط المحدد من الشركة المصنعة، ويوجد عادة على قائم الباب أو في دليل السيارة. الرقم على جانب الإطار ليس ضغط الاستخدام العادي." },
      ],
    },
    suspension: {
      signs: [
        "صوت طرق أو خبط عند المرور فوق المطبات.",
        "استمرار ارتداد السيارة بعد المطب.",
        "تآكل الإطارات بشكل غير متساو.",
        "ارتخاء المقود أو عدم ثبات السيارة أو انحرافها.",
      ],
      process: [
        { title: "فحص التعليق والتوجيه", body: "نفحص المساعدات والنوابض والجلب والأذرع والمفاصل وأجزاء التوجيه الظاهرة بحثاً عن التآكل أو الضرر أو الحركة غير الطبيعية." },
        { title: "ربط الصوت بالسبب", body: "قد ينتقل الصوت عبر هيكل السيارة. لذلك نفحص الأجزاء القريبة حتى يعتمد الإصلاح على العطل الحقيقي وليس على مكان سماع الصوت فقط." },
        { title: "تحديد خطة الإصلاح", body: "نوضح الأجزاء التي تحتاج إلى إصلاح الآن والأجزاء التي يمكن مراقبتها. قد يلزم فحص ميزان العجلات بعد عمل يغير موضع أجزاء التعليق." },
      ],
      safety: "توقف عن القيادة إذا أصبح المقود مرتخياً جداً أو انحرفت السيارة بقوة أو انكسر نابض أو ظهرت حركة واضحة غير طبيعية في عجلة. قد تؤثر هذه الأعطال في التحكم.",
      faq: [
        { question: "هل تؤثر المساعدات المتآكلة في الراحة فقط؟", answer: "لا. قد تؤثر أيضاً في تلامس الإطار مع الطريق وثبات الكبح والتحكم، خاصة على الطرق غير المستوية أو عند الحركة المفاجئة." },
        { question: "هل يحتاج إصلاح التعليق إلى ميزان عجلات؟", answer: "بعض الإصلاحات تغير موضع العجلة ويجب بعدها فحص الميزان. نوضح لك إن كان ذلك ينطبق على عمل سيارتك." },
        { question: "هل يمكن تشخيص صوت التعليق قبل تبديل القطع؟", answer: "غالباً نعم. قد يكشف الفحص وجود مفصل مرتخ أو جلبة متآكلة أو قاعدة متضررة أو حركة أخرى قبل الموافقة على القطع." },
      ],
    },
    roadworthy: {
      signs: [
        "شراء سيارة مستعملة والرغبة في فحص حالتها الأساسية.",
        "الاستعداد لرحلة طويلة أو فحص المركبة.",
        "ظهور صوت جديد أو ضوء تحذير أو تسرب سائل.",
        "الرغبة في ترتيب قائمة الإصلاح حسب السلامة والأولوية.",
      ],
      process: [
        { title: "إجراء فحص بصري", body: "نفحص الإطارات والمكابح والأنوار والسوائل والتسربات الظاهرة والأجزاء التي يمكن الوصول إليها تحت غطاء المحرك وأسفل السيارة." },
        { title: "فحص المشكلة التي لاحظتها", body: "أخبرنا عن أي ضوء تحذير أو صوت أو تغير في القيادة. يساعد ذلك على توجيه الفحص إلى ما لاحظته." },
        { title: "شرح النتائج", body: "نفصل بين أمور السلامة والصيانة والأعمال الاختيارية. لا يكشف الفحص البصري كل عطل مخفي، وسنوضح متى يلزم اختبار إضافي." },
      ],
      safety: "إذا وجدنا عطلاً قد يؤثر في التوجيه أو المكابح أو الإطارات أو سلامة المحرك، سنوضح سبب عدم قيادة السيارة حتى إصلاحه.",
      faq: [
        { question: "هل هذا فحص رسمي للمركبة؟", answer: "لا. هو فحص ورشة للمساعدة في اكتشاف الأعطال قبل الإصلاح أو الشراء أو الرحلة أو الفحص الرسمي. ولا يحل محل الفحص المطلوب من الجهات الرسمية." },
        { question: "هل يكشف الفحص كل المشكلات المخفية؟", answer: "لا. بعض الأعطال تظهر في ظروف قيادة معينة أو تحتاج إلى فك أجزاء أو فحص كمبيوتر أو اختبار متخصص. نوضح حدود الفحص." },
        { question: "هل يمكن فحص سيارة قبل شرائها؟", answer: "يمكننا إجراء فحص عملي في الورشة وشرح ما يظهر أو يتم اكتشافه في الاختبارات. تساعدك النتيجة على طرح أسئلة أفضل قبل القرار." },
      ],
    },
    "air-conditioning": {
      signs: [
        "الهواء غير بارد أو يحتاج وقتاً طويلاً للتبريد.",
        "ضعف التبريد عند توقف السيارة.",
        "ضعف تدفق الهواء رغم رفع سرعة المروحة.",
        "رائحة مزعجة أو صوت غريب أو وجود ماء داخل المقصورة.",
      ],
      process: [
        { title: "فحص الحرارة وتدفق الهواء", body: "نقيس حرارة الهواء ونفحص عمل المروحة وقوة التدفق. قد يقل التبريد بسبب فلتر مقصورة مسدود أو عطل في المروحة حتى مع وجود غاز التبريد." },
        { title: "فحص نظام المكيف", body: "نفحص ضغط التشغيل وعلامات التسرب الظاهرة وعمل الضاغط وأدوات التحكم الكهربائية المرتبطة." },
        { title: "إصلاح السبب", body: "إضافة غاز التبريد ليست الحل لكل عطل. نوضح إن كان النظام يحتاج إلى إصلاح تسرب أو عطل كهربائي أو فلتر أو قطعة أخرى." },
      ],
      safety: "غالباً يكون عطل المكيف متعلقاً بالراحة، لكن خروج بخار أو ارتفاع حرارة المحرك أو ظهور تحذير الحرارة أمر مختلف. توقف بأمان وأطفئ المحرك عند حدوث ذلك.",
      faq: [
        { question: "هل ضعف التبريد يعني دائماً نقص الغاز؟", answer: "لا. نقص الغاز سبب محتمل، لكن ضعف تدفق الهواء أو التسرب أو عطل المروحة أو الحساس أو الضاغط قد يعطي أعراضاً مشابهة." },
        { question: "لماذا تصدر رائحة سيئة من المكيف؟", answer: "قد يسبب فلتر المقصورة المتسخ أو الرطوبة حول المبخر أو الأوساخ في مجرى الهواء رائحة. يجب فحص المصدر قبل المعالجة." },
        { question: "لماذا يبرد المكيف أثناء القيادة ويضعف عند التوقف؟", answer: "يتغير تدفق الهواء على المكثف عند توقف السيارة. قد يظهر عطل المروحة أو الضغط أو نظام التبريد بشكل أوضح عند الوقوف." },
      ],
    },
  },
};

const PRICE_FACTORS = {
  en: {
    "oil-change": ["Oil and filter specification", "Fluid checks and any visible leak", "Additional findings during the visual check"],
    "brake-repairs": ["Pads, discs, fluid or other parts involved", "Wear pattern and condition found", "Parts option and labour required"],
    "engine-diagnostics": ["Diagnostic tests needed", "Fault cause found after testing", "Parts, electrical work or further checks"],
    "battery-replacement": ["Battery type and capacity", "Charging-system findings", "Fitment or related electrical work"],
    "tyres-wheels": ["Tyre size and condition", "Balancing or alignment findings", "Number of tyres or wheel work required"],
    suspension: ["Worn suspension or steering parts", "Condition found during inspection", "Parts and related alignment work"],
    roadworthy: ["Checks required for the vehicle", "Faults identified during inspection", "Any follow-up repair discussed"],
    "air-conditioning": ["System test and leak findings", "Electrical, refrigerant or mechanical work", "Parts and further testing required"],
  },
  ar: {
    "oil-change": ["مواصفات الزيت والفلتر", "فحص السوائل وأي تسرب ظاهر", "النتائج الإضافية أثناء الفحص البصري"],
    "brake-repairs": ["الفحمات أو الأقراص أو السائل والقطع المطلوبة", "حالة التآكل التي يظهرها الفحص", "خيار القطع والعمل المطلوب"],
    "engine-diagnostics": ["الفحوصات التشخيصية المطلوبة", "السبب الذي يظهر بعد الاختبار", "القطع أو العمل الكهربائي أو الفحوصات الإضافية"],
    "battery-replacement": ["نوع البطارية وسعتها", "نتائج فحص نظام الشحن", "التركيب أو العمل الكهربائي المرتبط"],
    "tyres-wheels": ["مقاس الإطار وحالته", "نتائج الترصيص أو الميزان", "عدد الإطارات أو العمل المطلوب للعجلات"],
    suspension: ["القطع التالفة في التعليق أو التوجيه", "الحالة التي يظهرها الفحص", "القطع والعمل المرتبط بالميزان"],
    roadworthy: ["الفحوصات المطلوبة للسيارة", "الأعطال التي يظهرها الفحص", "أي إصلاح لاحق تتم مناقشته"],
    "air-conditioning": ["نتائج فحص النظام والتسرب", "العمل الكهربائي أو الميكانيكي أو غاز التبريد", "القطع والفحوصات الإضافية المطلوبة"],
  },
};

const RELATED = {
  "oil-change": ["battery-replacement", "engine-diagnostics"],
  "brake-repairs": ["suspension", "tyres-wheels"],
  "engine-diagnostics": ["battery-replacement", "air-conditioning"],
  "battery-replacement": ["engine-diagnostics", "oil-change"],
  "tyres-wheels": ["suspension", "brake-repairs"],
  suspension: ["tyres-wheels", "brake-repairs"],
  roadworthy: ["brake-repairs", "tyres-wheels"],
  "air-conditioning": ["engine-diagnostics", "battery-replacement"],
};

for (const lang of ["en", "ar"]) {
  for (const slug of Object.keys(SERVICE_DETAILS[lang])) {
    SERVICE_DETAILS[lang][slug].priceFactors = PRICE_FACTORS[lang][slug];
    SERVICE_DETAILS[lang][slug].related = RELATED[slug];
  }
}
