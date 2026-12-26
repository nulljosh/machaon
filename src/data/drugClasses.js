// Which substances a warning means when it names a group: "NSAIDs (bleeding risk)" is about ibuprofen, aspirin, naproxen and celecoxib.
// Each row is the words a warning may open with, and the ids they cover. A missing id is a missed warning, so when in doubt it is in.
// src/test/interactions.test.js checks every id is real and holds the pairs that must never come back empty.
const SSRI = ['sertraline', 'fluoxetine', 'escitalopram', 'paroxetine', 'fluvoxamine'];
const SNRI = ['venlafaxine', 'duloxetine'];
const TCA = ['amitriptyline', 'nortriptyline', 'clomipramine'];
const BENZO = ['alprazolam', 'diazepam', 'clonazepam', 'lorazepam'];
const OPIOID = ['heroin', 'fentanyl', 'opium', 'tramadol', 'codeine', 'oxycodone', 'buprenorphine', 'kratom'];
const STIMULANT = ['adderall', 'cocaine', 'methamphetamine', 'amphetamine', 'khat', 'methylphenidate', 'lisdexamfetamine', 'concerta', 'caffeine', 'nicotine', 'mdma', 'mda', '6-apb', 'pseudoephedrine', 'atomoxetine', 'modafinil', 'phenylpiracetam', 'poppers'];
const ANTIPSYCHOTIC = ['quetiapine', 'aripiprazole', 'risperidone', 'olanzapine'];
const ANTICONVULSANT = ['valproate', 'carbamazepine', 'lamotrigine', 'topiramate', 'gabapentin', 'pregabalin'];
const NSAID = ['ibuprofen', 'aspirin', 'naproxen', 'celecoxib'];
const TRIPTAMINE = ['psilocybin', 'lsd', 'dmt', 'mescaline', '2c-b', '5-meo-dmt', 'salvia', 'ibogaine', 'ayahuasca', '4-aco-dmt', 'lsa'];
const CNS = [...BENZO, ...OPIOID, 'alcohol', 'ghb', 'phenibut', 'zolpidem', 'eszopiclone', 'gabapentin', 'pregabalin', 'diphenhydramine', 'hydroxyzine', 'cyclobenzaprine', 'trazodone', 'mirtazapine', 'quetiapine', 'olanzapine', 'amitriptyline', 'kava', 'valerian', 'ketamine', 'nitrous-oxide', 'mxe', 'pcp', 'betel-nut'];
const SEROTONIN = [...SSRI, ...SNRI, ...TCA, 'tramadol', 'fentanyl', 'mdma', 'mda', '6-apb', '5-htp', 'st-johns-wort', 'dxm', 'dextromethorphan-otc', 'trazodone', 'mirtazapine', 'buspirone', 'lithium', 'ayahuasca', '5-meo-dmt'];
const ANTICHOLINERGIC = ['diphenhydramine', 'hydroxyzine', 'meclizine', 'cyclobenzaprine', 'olanzapine', ...TCA];
const PRESSURE = ['lisinopril', 'propranolol', 'metoprolol', 'amlodipine', 'clonidine', 'guanfacine', 'spironolactone', 'furosemide'];

export const CLASSES = [
  [/\bssris?\b|antidepressants?\b/, SSRI],
  [/\bsnris?\b|antidepressants?\b/, SNRI],
  [/\btcas?\b|tricyclic|antidepressants?\b/, TCA],
  [/\bmaois?\b/, ['ayahuasca']],
  [/serotonergic/, SEROTONIN],
  [/\bnsaids?\b/, NSAID],
  [/blood thinners?|anticoagulants?/, ['warfarin']],
  [/blood thinners?|antiplatelet/, ['aspirin']],
  [/opioids?|opiates?/, OPIOID],
  [/benzodiazepines?|benzos?\b|gabaergic/, BENZO],
  [/gabaergic/, ['phenibut', 'ghb', 'alcohol', 'zolpidem', 'eszopiclone', 'kava', 'valerian']],
  [/cns depressants?|sedatives?|\bdepressants?\b/, CNS],
  [/stimulants?|vasoconstrictors?|dopaminergic/, STIMULANT],
  [/dopaminergic/, ['bupropion']],
  [/psychedelics?/, TRIPTAMINE],
  [/dissociatives?/, ['ketamine', 'dxm', 'dextromethorphan-otc', 'pcp', 'nitrous-oxide', 'mxe']],
  [/\bthc\b/, ['cannabis', 'delta-8-thc', 'thc-edibles']],
  [/antipsychotics?/, ANTIPSYCHOTIC],
  [/anticonvulsants?/, ANTICONVULSANT],
  [/anticholinergics?/, ANTICHOLINERGIC],
  [/blood pressure medications?|antihypertensives?/, PRESSURE],
  [/ace inhibitors?/, ['lisinopril']],
  [/beta-?blockers?/, ['propranolol', 'metoprolol']],
  [/calcium channel blockers?/, ['amlodipine']],
  [/(?<!potassium-sparing )diuretics?|thiazides?/, ['furosemide']],
  [/(?<!thiazide |loop |potassium-depleting )diuretics?/, ['spironolactone']],
  [/statins?\b/, ['atorvastatin']],
  [/nitrates?/, ['poppers']],
  [/pde5/, ['sildenafil']],
  [/\bppis?\b|proton pump/, ['omeprazole']],
  [/antacids?/, ['omeprazole', 'famotidine', 'bismuth-subsalicylate']],
  [/antibiotics?/, ['doxycycline', 'amoxicillin', 'azithromycin']],
  [/tetracyclines?/, ['doxycycline']],
  [/diabetes medications?|antidiabetics?|insulin/, ['metformin', 'semaglutide']],
  [/thyroid (medications?|hormones?)/, ['levothyroxine']],
  [/immunosuppressants?|corticosteroids?/, ['prednisone']],
  [/retinoids?|accutane/, ['isotretinoin']],
  [/estrogens?|contraceptives?/, ['estradiol']],
  [/racetams?/, ['piracetam', 'phenylpiracetam', 'aniracetam', 'noopept']],
  [/\bcholinergics?\b/, ['alpha-gpc', 'cdp-choline']],
  [/qt-prolonging/, ['azithromycin', 'hydroxychloroquine', 'escitalopram', 'ibogaine', 'loperamide', ...ANTIPSYCHOTIC, ...TCA]],
  [/lower seizure threshold/, ['bupropion', 'tramadol', 'lithium', 'prednisone', 'diphenhydramine', 'hydroxychloroquine', 'alcohol', 'cocaine', 'adderall', 'methylphenidate', 'concerta', 'lisdexamfetamine', 'atomoxetine', ...SSRI, ...SNRI, ...TCA, ...ANTIPSYCHOTIC]],
  [/cyp3a4 (and cyp2c19 )?inhibitors?/, ['fluvoxamine']],
  [/cyp2d6 inhibitors?/, ['fluoxetine', 'paroxetine', 'bupropion', 'duloxetine']],
  [/cyp1a2 inhibitors?|cyp2c19 inhibitors?/, ['fluvoxamine']],
  [/cyp3a4 inducers?/, ['st-johns-wort', 'carbamazepine']],
  [/omega-3|fish oil/, ['omega-3']],
  [/vitamin k\b/, ['vitamin-k2']],
  [/magnesium/, ['magnesium', 'magnesium-glycinate']],
  [/\bzinc/, ['zinc', 'zinc-picolinate']],
  [/\bb12\b/, ['b12', 'b-complex']],
  [/vitamin d\b/, ['vitamin-d']],
  [/amphetamines?/, ['adderall', 'amphetamine', 'lisdexamfetamine', 'methamphetamine']],
];
