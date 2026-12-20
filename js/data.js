/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* Demo catalogue for the PulseCare recreation. Prices, centre counts and report
   times are plausible placeholders in INR — replace with verified content
   before production use. Images: verified Unsplash stand-ins (HTTP 200,
   subject-checked) in labelled slots. Radiology slots use the one verified
   scan-monitor photo plus imaging-suite/theatre photos; alt text stays
   generic ("imaging suite") rather than claiming a specific scanner. */
window.PULSECARE_DATA = {
  pathologyGroups: [
    {
      id: 'blood-counts', code: 'PC-P-001', name: 'Blood Counts', tag: 'Popular',
      desc: 'CBC and related pathology tests that count and examine red cells, white cells and platelets.',
      img: 'https://images.unsplash.com/photo-1615461066159-fea0960485d5?q=80&w=800&auto=format&fit=crop', meta: 'Blood sample · Home collection',
      tests: [
        { id: 'cbc', code: 'PC-P-001-01', name: 'Complete Blood Count', desc: 'Haemoglobin, red and white cells and platelets for anaemia and infection.', price: 399, mrp: 899, sample: 'Blood sample', time: 'Reports in 6 hrs', tag: 'Popular' },
        { id: 'cbc-esr', code: 'PC-P-001-02', name: 'CBC with ESR', desc: 'CBC plus erythrocyte sedimentation rate, a marker of inflammation.', price: 499, mrp: 999, sample: 'Blood sample', time: 'Reports in 6 hrs', tag: '' },
        { id: 'peripheral-smear', code: 'PC-P-001-03', name: 'Peripheral Blood Smear', desc: 'Microscopy of blood cells to check shape, size and maturity.', price: 349, mrp: 699, sample: 'Blood sample', time: 'Reports in 12 hrs', tag: '' },
        { id: 'reticulocyte-count', code: 'PC-P-001-04', name: 'Reticulocyte Count', desc: 'Young red cell count used to assess bone marrow response.', price: 449, mrp: 899, sample: 'Blood sample', time: 'Reports in 12 hrs', tag: '' },
      ]
    },
    {
      id: 'diabetes', code: 'PC-P-002', name: 'Diabetes', tag: 'Popular',
      desc: 'Blood sugar and insulin tests to screen for, diagnose and monitor diabetes.',
      img: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=800&auto=format&fit=crop', meta: 'Blood sample · Home collection',
      tests: [
        { id: 'hba1c', code: 'PC-P-002-01', name: 'HbA1c', desc: 'Average blood sugar over the last two to three months.', price: 499, mrp: 999, sample: 'Blood sample', time: 'Reports in 6 hrs', tag: 'Popular' },
        { id: 'fasting-sugar', code: 'PC-P-002-02', name: 'Fasting Blood Sugar', desc: 'Blood glucose measured after 8 to 10 hours of fasting.', price: 199, mrp: 399, sample: 'Blood sample', time: 'Reports in 4 hrs', tag: '' },
        { id: 'postprandial-sugar', code: 'PC-P-002-03', name: 'Postprandial Blood Sugar', desc: 'Blood glucose measured two hours after a meal.', price: 199, mrp: 399, sample: 'Blood sample', time: 'Reports in 4 hrs', tag: '' },
        { id: 'fasting-insulin', code: 'PC-P-002-04', name: 'Fasting Insulin', desc: 'Insulin level after fasting, used with glucose to assess resistance.', price: 599, mrp: 1199, sample: 'Blood sample', time: 'Reports in 8 hrs', tag: '' },
      ]
    },
    {
      id: 'lipid-profile', code: 'PC-P-003', name: 'Lipid Profile', tag: '',
      desc: 'Cholesterol and triglyceride tests that assess heart health and fasting risk.',
      img: 'https://images.unsplash.com/photo-1606206873764-fd15e242df52?q=80&w=800&auto=format&fit=crop', meta: 'Blood sample · Fasting may apply',
      tests: [
        { id: 'lipid-profile', code: 'PC-P-003-01', name: 'Lipid Profile', desc: 'Total cholesterol, HDL, LDL and triglycerides.', price: 599, mrp: 1200, sample: 'Blood sample', time: 'Reports in 8 hrs', tag: 'Fasting required' },
        { id: 'lipid-apob', code: 'PC-P-003-02', name: 'Lipid Profile with ApoB', desc: 'Standard lipid panel plus apolipoprotein B, a heart-risk marker.', price: 899, mrp: 1799, sample: 'Blood sample', time: 'Reports in 12 hrs', tag: '' },
        { id: 'homocysteine', code: 'PC-P-003-03', name: 'Homocysteine', desc: 'Amino acid level linked to cardiovascular and vitamin risk.', price: 899, mrp: 1699, sample: 'Blood sample', time: 'Reports in 24 hrs', tag: '' },
      ]
    },
    {
      id: 'thyroid', code: 'PC-P-004', name: 'Thyroid', tag: '',
      desc: 'TSH, T3, T4 and antibody tests to check how your thyroid is working.',
      img: 'https://images.unsplash.com/photo-1581093450021-4a7360e9a6b5?q=80&w=800&auto=format&fit=crop', meta: 'Blood sample · Home collection',
      tests: [
        { id: 'thyroid-tsh', code: 'PC-P-004-01', name: 'Thyroid Stimulating Hormone (TSH)', desc: 'Screens for an underactive or overactive thyroid.', price: 549, mrp: 1100, sample: 'Blood sample', time: 'Reports in 6 hrs', tag: '' },
        { id: 't3-t4', code: 'PC-P-004-02', name: 'Total T3 and T4', desc: 'Total triiodothyronine and thyroxine levels in blood.', price: 699, mrp: 1399, sample: 'Blood sample', time: 'Reports in 8 hrs', tag: '' },
        { id: 'thyroid-profile', code: 'PC-P-004-03', name: 'Thyroid Profile (T3, T4, TSH)', desc: 'TSH, T3 and T4 together for a complete thyroid picture.', price: 899, mrp: 1799, sample: 'Blood sample', time: 'Reports in 8 hrs', tag: '' },
        { id: 'anti-tpo', code: 'PC-P-004-04', name: 'Anti-TPO Antibody', desc: 'Antibodies associated with autoimmune thyroid conditions.', price: 999, mrp: 1899, sample: 'Blood sample', time: 'Reports in 24 hrs', tag: '' },
      ]
    },
    {
      id: 'liver-function', code: 'PC-P-005', name: 'Liver Function', tag: '',
      desc: 'Enzymes, bilirubin and viral markers that show how well your liver is working.',
      img: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=800&auto=format&fit=crop', meta: 'Blood sample · Home collection',
      tests: [
        { id: 'lft', code: 'PC-P-005-01', name: 'Liver Function Test (LFT)', desc: 'Liver enzymes, bilirubin, albumin and globulin.', price: 699, mrp: 1300, sample: 'Blood sample', time: 'Reports in 6 hrs', tag: '' },
        { id: 'ggt', code: 'PC-P-005-02', name: 'Gamma GT (GGT)', desc: 'Liver enzyme that helps assess bile duct and liver disease.', price: 399, mrp: 799, sample: 'Blood sample', time: 'Reports in 8 hrs', tag: '' },
        { id: 'bilirubin', code: 'PC-P-005-03', name: 'Bilirubin (Total and Direct)', desc: 'Bilirubin levels used to assess jaundice and liver function.', price: 299, mrp: 599, sample: 'Blood sample', time: 'Reports in 6 hrs', tag: '' },
        { id: 'hbsag', code: 'PC-P-005-04', name: 'Hepatitis B Surface Antigen', desc: 'Screening test for hepatitis B surface antigen.', price: 799, mrp: 1499, sample: 'Blood sample', time: 'Reports in 12 hrs', tag: '' },
      ]
    },
    {
      id: 'kidney-function', code: 'PC-P-006', name: 'Kidney Function', tag: '',
      desc: 'Creatinine, urea, uric acid and urine protein tests for kidney health.',
      img: 'https://images.unsplash.com/photo-1615461066159-fea0960485d5?q=80&w=800&auto=format&fit=crop', meta: 'Blood and urine · Home collection',
      tests: [
        { id: 'kft', code: 'PC-P-006-01', name: 'Kidney Function Test (KFT)', desc: 'Creatinine, urea, uric acid and electrolytes.', price: 699, mrp: 1300, sample: 'Blood sample', time: 'Reports in 6 hrs', tag: '' },
        { id: 'creatinine', code: 'PC-P-006-02', name: 'Serum Creatinine', desc: 'Waste product used to estimate kidney filtration.', price: 249, mrp: 499, sample: 'Blood sample', time: 'Reports in 4 hrs', tag: '' },
        { id: 'uric-acid', code: 'PC-P-006-03', name: 'Uric Acid', desc: 'Uric acid level linked to gout and kidney stones.', price: 249, mrp: 499, sample: 'Blood sample', time: 'Reports in 6 hrs', tag: '' },
        { id: 'urine-microalbumin', code: 'PC-P-006-04', name: 'Urine Microalbumin', desc: 'Small amounts of protein in urine, an early kidney marker.', price: 599, mrp: 1199, sample: 'Urine sample', time: 'Reports in 12 hrs', tag: '' },
      ]
    },
    {
      id: 'vitamins', code: 'PC-P-007', name: 'Vitamins & Minerals', tag: 'Popular',
      desc: 'Vitamin D, B12, iron and calcium tests for common nutritional deficiencies.',
      img: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=800&auto=format&fit=crop', meta: 'Blood sample · Home collection',
      tests: [
        { id: 'vitamin-d', code: 'PC-P-007-01', name: 'Vitamin D 25-OH', desc: '25-hydroxyvitamin D level to check vitamin D status.', price: 1199, mrp: 2200, sample: 'Blood sample', time: 'Reports in 24 hrs', tag: 'Popular' },
        { id: 'vitamin-b12', code: 'PC-P-007-02', name: 'Vitamin B12', desc: 'B12 level to assess deficiency and related anaemia.', price: 899, mrp: 1600, sample: 'Blood sample', time: 'Reports in 24 hrs', tag: '' },
        { id: 'iron-studies', code: 'PC-P-007-03', name: 'Iron Studies', desc: 'Iron, ferritin and transferrin saturation.', price: 899, mrp: 1699, sample: 'Blood sample', time: 'Reports in 24 hrs', tag: '' },
        { id: 'serum-calcium', code: 'PC-P-007-04', name: 'Serum Calcium', desc: 'Calcium level for bone, nerve and kidney health.', price: 299, mrp: 599, sample: 'Blood sample', time: 'Reports in 6 hrs', tag: '' },
      ]
    },
    {
      id: 'urine-analysis', code: 'PC-P-008', name: 'Urine Analysis', tag: '',
      desc: 'Routine, culture and pregnancy urine tests for infection and screening.',
      img: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?q=80&w=800&auto=format&fit=crop', meta: 'Urine sample · Home collection',
      tests: [
        { id: 'urine-routine', code: 'PC-P-008-01', name: 'Urine Routine', desc: 'Chemical and microscopic urine examination.', price: 299, mrp: 600, sample: 'Urine sample', time: 'Reports in 4 hrs', tag: '' },
        { id: 'urine-culture', code: 'PC-P-008-02', name: 'Urine Culture', desc: 'Culture and sensitivity for urinary tract infection.', price: 699, mrp: 1399, sample: 'Urine sample', time: 'Reports in 48 hrs', tag: '' },
        { id: 'urine-pregnancy', code: 'PC-P-008-03', name: 'Urine Pregnancy Test', desc: 'hCG urine test for early pregnancy detection.', price: 249, mrp: 499, sample: 'Urine sample', time: 'Reports in 2 hrs', tag: '' },
      ]
    },
    {
      id: 'infection', code: 'PC-P-009', name: 'Infection & Immunity', tag: '',
      desc: 'Dengue, typhoid, inflammation and viral screening tests.',
      img: 'https://images.unsplash.com/photo-1581093450021-4a7360e9a6b5?q=80&w=800&auto=format&fit=crop', meta: 'Blood sample · Home collection',
      tests: [
        { id: 'dengue-ns1', code: 'PC-P-009-01', name: 'Dengue NS1 Antigen', desc: 'Early dengue antigen test, usually positive in the first five days.', price: 999, mrp: 1800, sample: 'Blood sample', time: 'Reports in 4 hrs', tag: 'Popular' },
        { id: 'widal', code: 'PC-P-009-02', name: 'Widal Test', desc: 'Antibody test used alongside clinical findings for typhoid.', price: 399, mrp: 799, sample: 'Blood sample', time: 'Reports in 12 hrs', tag: '' },
        { id: 'crp', code: 'PC-P-009-03', name: 'C-Reactive Protein (CRP)', desc: 'C-reactive protein, a marker of acute inflammation.', price: 449, mrp: 899, sample: 'Blood sample', time: 'Reports in 6 hrs', tag: '' },
        { id: 'hiv', code: 'PC-P-009-04', name: 'HIV 1 and 2 Screening', desc: 'Screening test for HIV-1 and HIV-2 antibodies.', price: 799, mrp: 1499, sample: 'Blood sample', time: 'Reports in 24 hrs', tag: '' },
      ]
    },
    {
      id: 'hormones', code: 'PC-P-010', name: 'Hormones', tag: '',
      desc: 'Reproductive and pituitary hormone tests for fertility and hormone balance.',
      img: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=800&auto=format&fit=crop', meta: 'Blood sample · Home collection',
      tests: [
        { id: 'testosterone', code: 'PC-P-010-01', name: 'Testosterone (Total)', desc: 'Total testosterone level for men and women.', price: 899, mrp: 1699, sample: 'Blood sample', time: 'Reports in 24 hrs', tag: '' },
        { id: 'prolactin', code: 'PC-P-010-02', name: 'Prolactin', desc: 'Pituitary hormone that affects fertility and lactation.', price: 799, mrp: 1499, sample: 'Blood sample', time: 'Reports in 24 hrs', tag: '' },
        { id: 'fsh-lh', code: 'PC-P-010-03', name: 'FSH and LH', desc: 'Reproductive hormones that assess ovarian or testicular function.', price: 999, mrp: 1899, sample: 'Blood sample', time: 'Reports in 24 hrs', tag: '' },
        { id: 'amh', code: 'PC-P-010-04', name: 'AMH (Anti-Mullerian Hormone)', desc: 'Ovarian reserve marker used in fertility assessment.', price: 1899, mrp: 3200, sample: 'Blood sample', time: 'Reports in 24 hrs', tag: '' },
      ]
    },
  ],
  pathology: [],
  radiologyGroups: [
    {
      id: 'xray', code: 'PC-R-001', name: 'X-Ray', tag: 'Popular',
      desc: 'Plain X-rays of the chest, spine, joints and dental arches. Quick, low-dose imaging.',
      img: 'https://images.unsplash.com/photo-1550831107-1553da8c8464?q=80&w=800&auto=format&fit=crop', meta: 'Imaging · Centre visit',
      tests: [
        { id: 'chest-xray-pa', code: 'PC-R-001-01', name: 'Chest X-Ray PA', desc: 'Front-to-back chest X-ray of the heart, lungs and ribs.', price: 899, mrp: 1500, sample: 'No sample needed', time: 'Reports in 4 hrs', tag: 'Popular' },
        { id: 'chest-xray-lateral', code: 'PC-R-001-02', name: 'Chest X-Ray Lateral', desc: 'Side view of the chest, often paired with the PA view.', price: 899, mrp: 1500, sample: 'No sample needed', time: 'Reports in 4 hrs', tag: '' },
        { id: 'xray-kub', code: 'PC-R-001-03', name: 'X-Ray KUB', desc: 'Kidneys, ureters and bladder X-ray for stones and obstruction.', price: 999, mrp: 1800, sample: 'No sample needed', time: 'Reports in 6 hrs', tag: '' },
        { id: 'xray-knee', code: 'PC-R-001-04', name: 'Knee X-Ray', desc: 'AP and lateral views of the knee joint.', price: 899, mrp: 1500, sample: 'No sample needed', time: 'Reports in 4 hrs', tag: '' },
        { id: 'xray-lumbar-spine', code: 'PC-R-001-05', name: 'Lumbar Spine X-Ray', desc: 'AP and lateral views of the lower back.', price: 999, mrp: 1800, sample: 'No sample needed', time: 'Reports in 6 hrs', tag: '' },
        { id: 'xray-shoulder', code: 'PC-R-001-06', name: 'Shoulder X-Ray', desc: 'AP and lateral views of the shoulder joint.', price: 899, mrp: 1500, sample: 'No sample needed', time: 'Reports in 4 hrs', tag: '' },
        { id: 'dental-opg', code: 'PC-R-001-07', name: 'Dental OPG', desc: 'Panoramic X-ray of the upper and lower jaws and teeth.', price: 699, mrp: 1299, sample: 'No sample needed', time: 'Reports in 6 hrs', tag: '' },
      ]
    },
    {
      id: 'mri', code: 'PC-R-002', name: 'MRI', tag: 'Popular',
      desc: 'Detailed soft-tissue imaging of the brain, spine, joints and abdomen — no radiation.',
      img: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=800&auto=format&fit=crop', meta: 'Imaging · Appointment',
      tests: [
        { id: 'mri-brain', code: 'PC-R-002-01', name: 'MRI Brain', desc: 'Detailed images of the brain and surrounding tissue.', price: 6999, mrp: 11999, sample: 'No sample needed', time: 'Reports in 24 hrs', tag: 'Popular' },
        { id: 'mri-spine-lumbar', code: 'PC-R-002-02', name: 'MRI Spine Lumbar', desc: 'Lumbar spine, discs and nerve roots.', price: 6499, mrp: 11000, sample: 'No sample needed', time: 'Reports in 24 hrs', tag: '' },
        { id: 'mri-spine-cervical', code: 'PC-R-002-03', name: 'MRI Spine Cervical', desc: 'Neck spine, discs and spinal cord.', price: 6499, mrp: 11000, sample: 'No sample needed', time: 'Reports in 24 hrs', tag: '' },
        { id: 'mri-knee', code: 'PC-R-002-04', name: 'MRI Knee', desc: 'Ligaments, cartilage and soft tissue of the knee.', price: 6499, mrp: 11000, sample: 'No sample needed', time: 'Reports in 24 hrs', tag: '' },
        { id: 'mri-abdomen', code: 'PC-R-002-05', name: 'MRI Abdomen', desc: 'Organs of the abdomen, including liver and kidneys.', price: 7999, mrp: 13999, sample: 'No sample needed', time: 'Reports in 24 hrs', tag: '' },
      ]
    },
    {
      id: 'ct-scan', code: 'PC-R-003', name: 'CT Scan', tag: '',
      desc: 'Cross-sectional CT imaging for the chest, brain and abdomen with low-dose protocols.',
      img: 'https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=800&auto=format&fit=crop', meta: 'Imaging · Appointment',
      tests: [
        { id: 'ct-chest-hrct', code: 'PC-R-003-01', name: 'CT Chest HRCT', desc: 'High-resolution CT of the lungs and airways.', price: 4999, mrp: 8000, sample: 'No sample needed', time: 'Reports in 12 hrs', tag: 'Popular' },
        { id: 'ct-abdomen', code: 'PC-R-003-02', name: 'CT Abdomen', desc: 'Cross-sectional images of abdominal organs.', price: 3999, mrp: 7000, sample: 'No sample needed', time: 'Reports in 12 hrs', tag: 'Fasting required' },
        { id: 'ct-brain', code: 'PC-R-003-03', name: 'CT Brain', desc: 'CT images of the brain for acute assessment.', price: 3999, mrp: 7000, sample: 'No sample needed', time: 'Reports in 12 hrs', tag: '' },
        { id: 'ct-kub', code: 'PC-R-003-04', name: 'CT KUB', desc: 'CT of kidneys, ureters and bladder for stones.', price: 3499, mrp: 6500, sample: 'No sample needed', time: 'Reports in 12 hrs', tag: '' },
      ]
    },
    {
      id: 'ultrasound', code: 'PC-R-004', name: 'Ultrasound', tag: '',
      desc: 'Sound-wave imaging for abdominal, pelvic and obstetric scans, plus Doppler.',
      img: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?q=80&w=800&auto=format&fit=crop', meta: 'Imaging · Centre visit',
      tests: [
        { id: 'ultrasound-abdomen', code: 'PC-R-004-01', name: 'Ultrasound Abdomen', desc: 'Liver, gallbladder, kidneys, pancreas and spleen.', price: 1499, mrp: 2800, sample: 'No sample needed', time: 'Reports in 6 hrs', tag: 'Fasting required' },
        { id: 'ultrasound-pelvis', code: 'PC-R-004-02', name: 'Ultrasound Pelvis', desc: 'Uterus, ovaries or prostate and surrounding pelvis.', price: 1499, mrp: 2800, sample: 'No sample needed', time: 'Reports in 6 hrs', tag: '' },
        { id: 'ultrasound-whole-abdomen', code: 'PC-R-004-03', name: 'Ultrasound Whole Abdomen', desc: 'Complete abdominal and pelvic ultrasound.', price: 1999, mrp: 3600, sample: 'No sample needed', time: 'Reports in 6 hrs', tag: '' },
        { id: 'obstetric-ultrasound', code: 'PC-R-004-04', name: 'Obstetric Ultrasound', desc: 'Growth, position and wellbeing scan in pregnancy.', price: 1999, mrp: 3600, sample: 'No sample needed', time: 'Reports in 6 hrs', tag: 'Popular' },
        { id: 'doppler-lower-limb', code: 'PC-R-004-05', name: 'Doppler Lower Limb', desc: 'Blood flow in the leg arteries and veins.', price: 2499, mrp: 4500, sample: 'No sample needed', time: 'Reports in 12 hrs', tag: '' },
      ]
    },
    {
      id: 'mammography', code: 'PC-R-005', name: 'Mammography', tag: '',
      desc: 'Low-dose breast X-rays for screening and diagnostic assessment.',
      img: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=800&auto=format&fit=crop', meta: 'Women\'s imaging · Appointment',
      tests: [
        { id: 'screening-mammography', code: 'PC-R-005-01', name: 'Screening Mammography', desc: 'Routine low-dose breast screening of both breasts.', price: 2499, mrp: 4500, sample: 'No sample needed', time: 'Reports in 24 hrs', tag: 'Popular' },
        { id: 'diagnostic-mammography', code: 'PC-R-005-02', name: 'Diagnostic Mammography', desc: 'Focused views of a breast symptom or finding.', price: 2999, mrp: 5400, sample: 'No sample needed', time: 'Reports in 24 hrs', tag: '' },
      ]
    },
    {
      id: 'dexa', code: 'PC-R-006', name: 'DEXA Scan', tag: '',
      desc: 'Bone mineral density and body composition scans for osteoporosis risk.',
      img: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?q=80&w=800&auto=format&fit=crop', meta: 'Imaging · Centre visit',
      tests: [
        { id: 'dexa-spine', code: 'PC-R-006-01', name: 'DEXA Spine', desc: 'Bone density of the lumbar spine.', price: 1999, mrp: 3500, sample: 'No sample needed', time: 'Reports in 24 hrs', tag: '' },
        { id: 'dexa-hip', code: 'PC-R-006-02', name: 'DEXA Hip', desc: 'Bone density of the hip.', price: 1999, mrp: 3500, sample: 'No sample needed', time: 'Reports in 24 hrs', tag: '' },
        { id: 'body-composition', code: 'PC-R-006-03', name: 'Whole Body Composition', desc: 'Body fat, muscle and bone composition scan.', price: 2499, mrp: 4200, sample: 'No sample needed', time: 'Reports in 24 hrs', tag: '' },
      ]
    },
  ],
  radiology: [],

  packages: [
    {
      id: 'executive-total-body', name: 'Executive Total Body Profile',
      desc: 'A broad screening package covering blood, urine, thyroid, vitamin and organ function tests.',
      price: 3499, mrp: 6999, testsCount: 72,
      features: ['Complete blood count, ESR and HbA1c', 'Lipid profile and liver function tests', 'Kidney function and urine routine tests', 'Thyroid profile with TSH', 'Vitamin D, vitamin B12 and iron studies'],
      popular: true
    },
    {
      id: 'comprehensive-basic-check', name: 'Comprehensive Basic Check',
      desc: 'A routine screening package covering key blood, urine and organ function tests.',
      price: 2499, mrp: 4999, testsCount: 52,
      features: ['Complete blood count and urine routine', 'Blood sugar and HbA1c tests', 'Lipid profile and liver function tests', 'Kidney function and thyroid tests', 'Basic vitamin screening'],
      popular: false
    },
    {
      id: 'essential-wellness-package', name: 'Essential Wellness Package',
      desc: 'A basic health screening package for regular monitoring of common indicators.',
      price: 1499, mrp: 2999, testsCount: 38,
      features: ['Complete blood count and urine routine', 'Fasting blood sugar and lipid profile', 'Liver and kidney function tests', 'Thyroid screening with TSH', 'Blood pressure and BMI check'],
      popular: false
    },
    {
      id: 'diabetes-care-profile', name: 'Diabetes Care Profile',
      desc: 'A focused profile for people monitoring blood sugar, kidney function and related risk markers.',
      price: 1999, mrp: 3999, testsCount: 28,
      features: ['HbA1c and fasting blood sugar', 'Kidney function and urine routine', 'Lipid profile and liver function tests', 'Vitamin B12 and thyroid tests', 'Urine microalbumin test'],
      popular: false
    }
  ],
  blogs: [
    { title: 'Understanding your lipid profile report', excerpt: 'LDL, HDL, triglycerides and total cholesterol are easier to interpret when you know the reference ranges and your overall risk factors.', date: '28 Nov 2026', mins: 5, cat: 'Heart health', img: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?q=80&w=800&auto=format&fit=crop' },
    { title: 'How to read thyroid test results: TSH, T3 and T4', excerpt: 'TSH is usually the first test checked for thyroid function, while T3 and T4 help explain the full picture.', date: '18 Nov 2026', mins: 6, cat: 'Thyroid health', img: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?q=80&w=800&auto=format&fit=crop' },
    { title: 'HbA1c vs fasting glucose: what is the difference', excerpt: 'Fasting glucose shows sugar at one point in time, while HbA1c reflects average levels over about three months.', date: '08 Nov 2026', mins: 4, cat: 'Diabetes care', img: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?q=80&w=800&auto=format&fit=crop' },
    { title: 'Vitamin D in winter: causes, testing and food sources', excerpt: 'Shorter days and less sun exposure can lower vitamin D levels, making testing useful in winter months.', date: '25 Oct 2026', mins: 5, cat: 'Nutrition', img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop' }
  ],
  cities: [
    { name: 'Delhi NCR', centres: 42, areas: ['Connaught Place', 'Karol Bagh', 'Lajpat Nagar', 'Dwarka'] },
    { name: 'Mumbai', centres: 36, areas: ['Andheri West', 'Bandra West', 'Powai', 'Thane West'] },
    { name: 'Bengaluru', centres: 30, areas: ['Koramangala', 'Indiranagar', 'Whitefield', 'Malleshwaram'] },
    { name: 'Hyderabad', centres: 26, areas: ['Banjara Hills', 'Gachibowli', 'Kondapur', 'Secunderabad'] },
    { name: 'Chennai', centres: 24, areas: ['Anna Nagar', 'T Nagar', 'Velachery', 'Adyar'] },
    { name: 'Pune', centres: 22, areas: ['Koregaon Park', 'Baner', 'Hinjewadi', 'Kothrud'] },
    { name: 'Kolkata', centres: 20, areas: ['Salt Lake', 'Park Street', 'Gariahat', 'New Town'] },
    { name: 'Ahmedabad', centres: 16, areas: ['Satellite', 'Prahlad Nagar', 'Navrangpura', 'Vastrapur'] }
  ]
};
