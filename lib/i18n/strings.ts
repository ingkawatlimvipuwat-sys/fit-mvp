/**
 * Thai-first UI strings with English fallback. No runtime switcher — one
 * file, two fields per key. Components import what they need.
 */
export const t = {
  appName: { th: 'Fit MVP', en: 'Fit MVP' },

  // Landing
  tagline: { th: 'หาขนาดที่ใช่สำหรับลูกค้าของคุณ', en: 'Find the right fit for your customers' },
  login: { th: 'เข้าสู่ระบบ', en: 'Log in' },
  signup: { th: 'สมัครสมาชิก', en: 'Sign up' },
  logout: { th: 'ออกจากระบบ', en: 'Log out' },
  howItWorks: { th: 'ใช้งานอย่างไร', en: 'How it works' },
  howStep1: { th: 'ร้านค้าเพิ่มเสื้อผ้าพร้อมขนาด', en: 'Retailer adds garments with measurements' },
  howStep2: { th: 'ลูกค้ากรอกสัดส่วนของตัวเอง', en: 'Customer enters their measurements' },
  howStep3: { th: 'ระบบบอกความพอดีทีละจุด', en: 'Get per-dimension fit results' },

  // Auth forms
  email: { th: 'อีเมล', en: 'Email' },
  password: { th: 'รหัสผ่าน', en: 'Password' },
  shopName: { th: 'ชื่อร้าน', en: 'Shop name' },
  shopSlug: { th: 'ลิงก์ร้าน (ตัวอักษรภาษาอังกฤษและ -)', en: 'Shop URL slug' },
  signupSubmit: { th: 'สร้างบัญชี', en: 'Create account' },
  loginSubmit: { th: 'เข้าสู่ระบบ', en: 'Log in' },
  authError: { th: 'เกิดข้อผิดพลาด กรุณาลองใหม่', en: 'An error occurred. Please try again.' },
  fitError: { th: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง', en: 'Something went wrong. Please try again.' },
  needOneMeasurement: { th: 'กรุณากรอกขนาดอย่างน้อย 1 รายการ', en: 'Please enter at least one measurement.' },
  networkError: { th: 'เชื่อมต่อไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่', en: 'Connection failed. Check your internet and try again.' },
  garmentNeedsMeasurement: { th: 'กรุณากรอกขนาดเสื้อผ้าอย่างน้อย 1 รายการ', en: 'Please enter at least one garment measurement.' },
  emailTaken: { th: 'อีเมลนี้ถูกใช้แล้ว กรุณาเข้าสู่ระบบแทน', en: 'This email is already registered. Try logging in instead.' },
  shopUnavailable: { th: 'ร้านค้าไม่พร้อมใช้งานชั่วคราว กรุณาลองใหม่ภายหลัง', en: 'The shop is temporarily unavailable. Please try again later.' },
  retry: { th: 'ลองใหม่', en: 'Retry' },
  dashboardUnavailable: {
    th: 'โหลดข้อมูลสินค้าไม่สำเร็จ กรุณาลองใหม่',
    en: "Couldn't load your products. Please try again.",
  },
  backToShop: { th: 'กลับไปหน้าร้าน', en: 'Back to shop' },
  otherGarments: { th: 'สินค้าอื่นของร้าน', en: 'More from this shop' },

  // Dashboard
  dashboardTitle: { th: 'แดชบอร์ดของร้าน', en: 'Shop dashboard' },
  addGarment: { th: 'เพิ่มเสื้อผ้า', en: 'Add garment' },
  noGarments: { th: 'ยังไม่มีเสื้อผ้า เพิ่มชิ้นแรกเลย', en: 'No garments yet. Add your first one.' },
  publicLink: { th: 'ลิงก์สาธารณะของร้าน', en: 'Public shop link' },
  copyLink: { th: 'คัดลอกลิงก์', en: 'Copy link' },
  deleteGarment: { th: 'ลบ', en: 'Delete' },
  confirmDelete: { th: 'ลบเสื้อผ้านี้ใช่ไหม? การลบย้อนกลับไม่ได้', en: 'Delete this garment? This cannot be undone.' },
  previewShop: { th: 'ดูหน้าร้าน', en: 'View shop page' },

  // Garment form
  garmentName: { th: 'ชื่อเสื้อผ้า', en: 'Garment name' },
  category: { th: 'ประเภท', en: 'Category' },
  catTop: { th: 'เสื้อ', en: 'Top' },
  catBottom: { th: 'กางเกง/กระโปรง', en: 'Bottom' },
  catDress: { th: 'เดรส', en: 'Dress' },
  sizeLabel: { th: 'ไซส์ (ไม่บังคับ)', en: 'Size (optional)' },
  sizeNone: { th: 'ไม่ระบุ', en: 'Not specified' },
  sizeFree: { th: 'ฟรีไซส์', en: 'Free size' },
  fitProfile: { th: 'ทรงการตัด', en: 'Fit profile' },
  profileRegular: { th: 'ทรงปกติ', en: 'Regular' },
  profileSlim: { th: 'ทรงเข้ารูป', en: 'Slim' },
  profileRelaxed: { th: 'ทรงหลวม', en: 'Relaxed' },
  photo: { th: 'รูปภาพ', en: 'Photo' },
  photoRequired: { th: 'จำเป็นต้องอัปโหลดรูป', en: 'Photo is required' },
  saveFailed: { th: 'บันทึกไม่สำเร็จ กรุณาลองใหม่', en: 'Save failed. Please try again.' },
  photoUploadFailed: { th: 'อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่ หรือใช้รูปที่มีขนาดเล็กลง', en: 'Photo upload failed. Try again, or use a smaller image.' },
  garmentNameRequired: { th: 'กรุณากรอกชื่อเสื้อผ้า', en: 'Please enter a garment name' },
  rulesetNotOwned: { th: 'ไม่พบกฎที่เลือก กรุณาเลือกกฎใหม่', en: 'The selected rule was not found. Please choose another.' },
  fitRuleInvalid: { th: 'กฎความพอดีไม่ถูกต้อง กรุณาตรวจสอบตัวเลข', en: 'The fit rule is not valid. Check the numbers.' },
  save: { th: 'บันทึก', en: 'Save' },
  editGarment: { th: 'แก้ไขเสื้อผ้า', en: 'Edit garment' },
  garmentMeasurements: { th: 'ขนาดเสื้อผ้า', en: 'Garment measurements' },
  replacePhoto: { th: 'เปลี่ยนรูป', en: 'Replace photo' },
  currentPhoto: { th: 'รูปปัจจุบัน', en: 'Current photo' },
  photoKeepCurrent: { th: 'ไม่เลือกไฟล์ = ใช้รูปเดิม', en: 'Leave empty to keep the current photo' },
  saving: { th: 'กำลังบันทึก…', en: 'Saving…' },
  confirmDropMeasurements: {
    th: 'เปลี่ยนประเภทแล้ว ขนาดต่อไปนี้จะถูกลบ: {dims} — บันทึกต่อไหม?',
    en: 'Changing category will discard these measurements: {dims} — save anyway?',
  },

  // Customer-facing
  yourMeasurements: { th: 'ขนาดของคุณ', en: 'Your measurements' },
  checkFit: { th: 'ตรวจสอบความพอดี', en: 'Check fit' },
  overall: { th: 'สรุป', en: 'Overall' },
  verdictTooTight: { th: 'คับเกินไป', en: 'Too tight' },
  verdictSnug: { th: 'พอดีตัว', en: 'Snug' },
  verdictGood: { th: 'พอดี', en: 'Good fit' },
  verdictLoose: { th: 'หลวม', en: 'Loose' },
  verdictUnknown: { th: 'ไม่ได้ระบุ', en: 'Not specified' },

  // Fit rules
  fitRules: { th: 'กฎความพอดี', en: 'Fit rules' },
  fitRulesNav: { th: 'กฎของร้าน', en: 'Shop rules' },
  fitRuleNew: { th: 'สร้างกฎใหม่', en: 'New rule' },
  fitRuleName: { th: 'ชื่อกฎ', en: 'Rule name' },
  fitRuleNamePlaceholder: { th: 'เช่น ผ้ายืด', en: 'e.g. Stretchy jersey' },
  fitRuleTightBelow: { th: 'แน่นเกินไป เมื่อแคบกว่าตัวมากกว่า…', en: 'Too tight when narrower than the body by more than…' },
  fitRuleGoodFrom: { th: 'พอดี ตั้งแต่…', en: 'Good fit from…' },
  fitRuleGoodTo: { th: '…ถึง…', en: '…to…' },
  fitRulePreview: { th: 'ตัวอย่าง', en: 'Preview' },
  fitRulePerDimension: { th: 'ปรับเฉพาะบางจุด', en: 'Per-measurement exceptions' },
  fitRuleSameAsAbove: { th: 'เหมือนด้านบน', en: 'Same as above' },
  fitRuleOverride: { th: 'ปรับเฉพาะสินค้านี้', en: 'Custom rule for this garment only' },
  fitRuleGarmentCount: { th: 'สินค้าที่ใช้กฎนี้', en: 'Garments using this rule' },
  fitRuleDeleteConfirm: { th: 'ลบกฎนี้? สินค้าที่ใช้อยู่จะกลับไปใช้ทรงมาตรฐาน', en: 'Delete this rule? Garments using it revert to their built-in profile.' },
  fitRuleNone: { th: 'ยังไม่มีกฎของร้าน', en: 'No shop rules yet' },
  fitRuleBuiltIn: { th: 'ทรงมาตรฐาน', en: 'Built-in profiles' },
  fitRuleShopRules: { th: 'กฎของร้าน', en: 'Shop rules' },
  cancel: { th: 'ยกเลิก', en: 'Cancel' },
  delete: { th: 'ลบ', en: 'Delete' },
  edit: { th: 'แก้ไข', en: 'Edit' },

  // Orientation / navigation (UX audit 2026-08-18)
  dashboardBadge: { th: 'แดชบอร์ดร้านค้า', en: 'Shop dashboard' },
  navGarments: { th: 'เสื้อผ้า', en: 'Garments' },
  backToDashboard: { th: 'กลับไปแดชบอร์ด', en: 'Back to dashboard' },
  backToHome: { th: 'กลับหน้าแรก', en: 'Back to home' },

  // Auth cross-links and errors (UX audit 2026-08-18)
  noAccountYet: { th: 'ยังไม่มีบัญชี?', en: 'Don’t have an account?' },
  haveAccount: { th: 'มีบัญชีแล้ว?', en: 'Already have an account?' },
  authInvalidCredentials: { th: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง', en: 'Wrong email or password.' },
  loginRequired: { th: 'กรุณาเข้าสู่ระบบก่อน', en: 'Please log in to continue.' },

  // Not-found pages (UX audit 2026-08-18)
  notFoundTitle: { th: 'ไม่พบหน้านี้', en: 'Page not found' },
  notFoundBody: {
    th: 'ลิงก์อาจไม่ถูกต้องหรือถูกลบไปแล้ว กรุณาตรวจสอบลิงก์อีกครั้ง',
    en: 'The link may be wrong, or the page may have been removed. Please check the link.',
  },
  notFoundShopTitle: { th: 'ไม่พบร้านค้านี้', en: 'Shop not found' },
  notFoundShopBody: {
    th: 'ลิงก์ร้านอาจไม่ครบหรือไม่ถูกต้อง กรุณาตรวจสอบลิงก์ที่ได้รับจากร้านค้าอีกครั้ง',
    en: 'The shop link may be incomplete or incorrect. Please check the link your retailer sent you.',
  },
  notFoundGarmentTitle: { th: 'ไม่พบสินค้านี้', en: 'Item not found' },
  notFoundGarmentBody: {
    th: 'สินค้านี้อาจถูกลบไปแล้ว ดูสินค้าอื่นได้ที่หน้าร้าน',
    en: 'This item may have been removed. Browse the shop to see what else is available.',
  },

  // Landing (UX audit 2026-08-18)
  customerHint: {
    th: 'เป็นลูกค้า? เปิดลิงก์ร้านที่ได้รับจากร้านค้าเพื่อเริ่มใช้งาน',
    en: 'A customer? Open the shop link your retailer sent you.',
  },

  // Fit result wording (UX audit 2026-08-18, C1)
  // diff is customer minus garment: positive means the garment is the smaller
  // of the two. Never show the raw signed number — it reads backwards against
  // the ease convention used everywhere else.
  diffSmaller: { th: 'เล็กกว่าตัว {n} ซม.', en: '{n} cm smaller than you' },
  diffRoomier: { th: 'ใหญ่กว่าตัว {n} ซม.', en: '{n} cm roomier than you' },
  diffExact: { th: 'เท่าตัวพอดี', en: 'same as your measurement' },

  // Prefilled measurements (UX audit 2026-08-18, C5)
  prefilledNotice: { th: 'กรอกไว้ให้จากขนาดล่าสุดของคุณ', en: 'Filled in from your most recent measurements' },
  clearMeasurements: { th: 'ล้างค่า', en: 'Clear' },

  // Fit-rules load failure (UX audit 2026-08-18, C3)
  fitRulesLoadFailed: {
    th: 'โหลดกฎของร้านไม่สำเร็จ กรุณารีเฟรชหน้านี้',
    en: 'Could not load your shop rules. Please refresh the page.',
  },

  // Unsaved-work guard (UX audit 2026-08-18, D2)
  confirmDiscard: {
    th: 'ออกจากหน้านี้? ข้อมูลที่กรอกไว้จะหายไป',
    en: 'Leave this page? Anything you typed will be lost.',
  },
// Dashboard translation (C6, 2026-08-18).
  // summarize() in FitRulesManager had these as inline Thai template literals;
  // they need both languages now. {from}/{to} are always positive magnitudes —
  // the sign is carried by which key is chosen, not by the number.
  ruleSummaryRoomy: {
    th: 'พอดีเมื่อกว้างกว่าตัว {from}–{to} ซม.',
    en: 'Fits when {from}–{to} cm roomier than the body',
  },
  ruleSummaryStraddle: {
    th: 'พอดีตั้งแต่แคบกว่าตัว {from} ซม. ถึงกว้างกว่าตัว {to} ซม.',
    en: 'Fits from {from} cm narrower to {to} cm roomier than the body',
  },
  ruleSummaryNarrow: {
    th: 'พอดีเมื่อแคบกว่าตัว {from}–{to} ซม.',
    en: 'Fits when {from}–{to} cm narrower than the body',
  },
  fitRuleExample: {
    th: 'ลูกค้ารอบอก {body} ซม. + เสื้อ {garment} ซม. →',
    en: 'Customer chest {body} cm + garment {garment} cm →',
  },
  unitCm: { th: 'ซม.', en: 'cm' },

  // --- Colour & fabric: shopper tabs ---
  tabFit:    { th: 'ความพอดี', en: 'Fit' },
  tabColour: { th: 'สี', en: 'Colour' },
  tabFabric: { th: 'เนื้อผ้า', en: 'Fabric' },

  // --- Colour & fabric: retailer form ---
  coloursSection:         { th: 'สีของสินค้า', en: 'Colours' },
  addColour:              { th: 'เพิ่มสี', en: 'Add colour' },
  colourName:             { th: 'ชื่อสี', en: 'Colour name' },
  removeColour:           { th: 'ลบสี', en: 'Remove colour' },
  colourNameRequired:     { th: 'กรุณาใส่ชื่อสีทุกสี', en: 'Every colour needs a name' },
  trueColourPhoto:        { th: 'รูปสีจริง (วางราบ แสงธรรมชาติ)', en: 'True colour photo (laid flat, daylight)' },
  fabricSection:          { th: 'เนื้อผ้า', en: 'Fabric' },
  fabricTechnicalDetails: { th: 'รายละเอียดทางเทคนิค', en: 'Technical details' },
  fabricPhoto:            { th: 'รูปใกล้เนื้อผ้า', en: 'Fabric close-up photo' },
  removeFabricPhoto:      { th: 'ลบรูปผ้านี้', en: 'Remove this photo' },
  notSet:                 { th: 'ไม่ระบุ', en: 'Not set' },

  // --- Fabric chips: group labels and values ---
  // The VALUE keys are derived at runtime by chipStringKey() in
  // lib/garment/colour-fabric.ts, which builds e.g. 'finishSlightSheen' from
  // the group 'finish' and the enum value 'slight_sheen'. Renaming a key here
  // without renaming the enum value there renders a blank label, with no error.
  finish:            { th: 'ความเงา', en: 'Finish' },
  finishMatte:       { th: 'ด้าน', en: 'Matte' },
  finishSlightSheen: { th: 'เงาเล็กน้อย', en: 'Slight sheen' },
  finishGlossy:      { th: 'เงา', en: 'Glossy' },
  thickness:         { th: 'ความหนา', en: 'Thickness' },
  thicknessThin:     { th: 'บาง', en: 'Thin' },
  thicknessMedium:   { th: 'ปานกลาง', en: 'Medium' },
  thicknessThick:    { th: 'หนา', en: 'Thick' },
  stretch:           { th: 'ความยืด', en: 'Stretch' },
  stretchNone:       { th: 'ไม่ยืด', en: 'None' },
  stretchSome:       { th: 'ยืดเล็กน้อย', en: 'Some' },
  stretchHigh:       { th: 'ยืดมาก', en: 'High' },
  feel:              { th: 'สัมผัส', en: 'Feel' },
  feelSoft:          { th: 'นุ่ม', en: 'Soft' },
  feelCrisp:         { th: 'แข็งอยู่ทรง', en: 'Crisp' },
  feelRough:         { th: 'หยาบ', en: 'Rough' },

  // --- Fabric chip definitions ---
  // Anchors so "thin" and "stretchy" mean the same thing to every retailer and
  // shopper. Shown under the form's radio groups and under the shopper's chips.
  thicknessHint: {
    th: 'บาง < 150 g/m² · ปานกลาง 150–300 · หนา > 300',
    en: 'Thin < 150 g/m² · Medium 150–300 · Thick > 300',
  },
  stretchHint: {
    th: 'เมื่อดึงผ้า: ไม่ยืด < 5% · ยืดเล็กน้อย 5–15% · ยืดมาก > 15%',
    en: 'When pulled: none < 5% · some 5–15% · high > 15%',
  },

  // --- Fabric technical labels ---
  composition:  { th: 'ส่วนประกอบ', en: 'Composition' },
  weightGsm:    { th: 'น้ำหนัก (g/m²)', en: 'Weight (g/m²)' },
  construction: { th: 'โครงสร้างผ้า (วิธีทอ/ถัก)', en: 'Construction (weave/knit)' },
  constructionHint: { th: 'เช่น ทอลายขัด, เจอร์ซีย์, ลายสอง', en: 'e.g. plain weave, single jersey, twill' },
  threadCount:  { th: 'จำนวนเส้นด้ายต่อตารางนิ้ว', en: 'Thread count (per square inch)' },
  poreSizeMm:   { th: 'ขนาดรูผ้า (มม.)', en: 'Pore size (mm)' },
  notes:        { th: 'หมายเหตุ', en: 'Notes' },

  // --- Colour & fabric: shopper copy ---
  trueColourCaption:      { th: 'ถ่ายวางราบใต้แสงธรรมชาติ', en: 'Photographed flat under daylight' },
  screenColourDisclaimer: { th: 'สีจริงอาจต่างจากหน้าจอเล็กน้อย', en: 'Real colour may differ slightly from your screen' },
  moreColours:            { th: '+{n}', en: '+{n}' },

  // --- Colour & fabric: errors ---
  colourInvalid: { th: 'ข้อมูลสีไม่ถูกต้อง', en: 'Invalid colour data' },
  fabricInvalid: { th: 'ข้อมูลเนื้อผ้าไม่ถูกต้อง', en: 'Invalid fabric data' },

  // --- Virtual try-on (OpenArt). Out of credits uses tryOnUnavailable. ---
  tryOnTitle: { th: 'ลองสวม', en: 'Try on' },
  tryOnHint: {
    th: 'ถ่ายหรืออัปโหลดรูปเต็มตัว เพื่อดูภาพคุณใส่สินค้านี้',
    en: 'Take or upload a full-body photo to see yourself in this item',
  },
  tryOnUpload: { th: 'อัปโหลดรูป', en: 'Upload photo' },
  tryOnCamera: { th: 'ถ่ายรูป', en: 'Take photo' },
  tryOnSubmit: { th: 'ดูว่าใส่แล้วเป็นยังไง', en: 'See how it looks' },
  tryOnWorking: { th: 'กำลังสร้างรูป…', en: 'Creating your photo…' },
  tryOnWaitTrying: { th: 'กำลังลองใส่เสื้อผ้า…', en: 'Trying on the clothes…' },
  tryOnWaitFabric: { th: 'กำลังดูว่าผ้าเข้ากับตัวไหม…', en: 'Checking the fabric fit…' },
  tryOnWaitColour: { th: 'กำลังจับคู่สีและลาย…', en: 'Matching the colour and print…' },
  tryOnWaitPose: { th: 'กำลังจัดทรงให้เข้ากับท่าของคุณ…', en: 'Fitting it to your pose…' },
  tryOnWaitAlmost: { th: 'เกือบเสร็จแล้ว รออีกนิด…', en: 'Almost ready, hang tight…' },
  tryOnWaitFinish: { th: 'กำลังเก็บรายละเอียดชิ้นสุดท้าย…', en: 'Finishing the last details…' },
  tryOnResult: { th: 'รูปคุณใส่สินค้านี้', en: 'You in this item' },
  tryOnPhotoAlt: { th: 'รูปคุณใส่สินค้านี้', en: 'You wearing this item' },
  tryOnYourPhoto: { th: 'รูปที่อัปโหลด', en: 'Your photo' },
  tryOnAgain: { th: 'ลองรูปอื่น', en: 'Try another photo' },
  tryOnNeedPhoto: { th: 'กรุณาเลือกรูปก่อน', en: 'Please choose a photo first' },
  tryOnChangePhoto: { th: 'เปลี่ยนรูป', en: 'Change photo' },
  tryOnUnavailable: { th: 'บริการนี้ไม่พร้อมให้ใช้ชั่วคราว', en: 'Service is temporarily unavailable' },
  tryOnFailed: { th: 'สร้างรูปไม่สำเร็จ ลองอีกครั้ง', en: 'Could not create the photo. Please try again.' },
  tryOnTooLarge: { th: 'รูปใหญ่เกินไป ลองรูปที่เล็กกว่า', en: 'That photo is too large. Try a smaller one.' },

  // --- Fit form and result (redesign) ---
  easeBarCaption: {
    th: 'จุดบนแถบแสดงว่าเสื้อผ้าตัวนี้อยู่ตรงไหนระหว่างคับกับหลวม ตามกฎของร้าน',
    en: 'The dot shows where this garment sits between tight and loose, by the shop’s rule.',
  },
  blankNotScored: { th: 'ช่องที่เว้นว่างจะไม่ถูกนำมาประเมิน', en: 'Blank fields are not scored.' },
  fitSummaryAllGood: { th: 'พอดีทุกจุด', en: 'Good fit everywhere' },
  fitSummaryCount: { th: 'พอดี {good} จาก {scored} จุด', en: '{good} of {scored} measurements fit well' },
  editMeasurements: { th: 'แก้ไขขนาดของคุณ', en: 'Edit your measurements' },

  // --- Size helper (fit form) ---
  sizeHelperTitle:   { th: 'ไม่แน่ใจขนาดตัวเอง?', en: 'Not sure of your measurements?' },
  sizeHelperIntro:   {
    th: 'เลือกไซซ์เพื่อกรอกให้อัตโนมัติ หรือกรอกที่รู้แล้วให้เราประมาณส่วนที่เหลือ (สำหรับผู้ใหญ่)',
    en: 'Pick a size to fill the fields, or enter what you know and we\'ll estimate the rest (adult sizing).',
  },
  profileWomen:      { th: 'ผู้หญิง', en: "Women's" },
  profileMen:        { th: 'ผู้ชาย', en: "Men's" },
  estimateRest:      { th: 'ประมาณส่วนที่เหลือ', en: 'Estimate the rest' },
  estimatedAs:       {
    th: 'ประมาณว่าเป็นไซซ์ {size} — ปรับค่าที่ไม่ตรงได้',
    en: 'Estimated as size {size} — adjust anything that\'s off.',
  },
  filledFromSize:    {
    th: 'กรอกจากไซซ์ {size} แล้ว — ปรับค่าที่ไม่ตรงได้',
    en: 'Filled from size {size} — adjust anything that\'s off.',
  },
  needMeasurementToEstimate: {
    th: 'กรอกขนาดที่รู้อย่างน้อย 1 รายการก่อน',
    en: 'Enter at least one measurement first.',
  },

  // ---- Catalogue: products and versions (Stage 1) ----
  newProduct: { th: 'เพิ่มสินค้า', en: 'New product' },
  productName: { th: 'ชื่อสินค้า', en: 'Product name' },
  versionsCount: { th: '{n} แบบ', en: '{n} versions' },
  addVersion: { th: '+ เพิ่มแบบ', en: '+ Add version' },
  duplicateVersion: { th: 'ทำซ้ำ', en: 'Duplicate' },
  copyShopperLink: { th: 'คัดลอกลิงก์ลูกค้า', en: 'Copy shopper link' },
  pickerSize: { th: 'ไซส์', en: 'Size' },
  pickerColour: { th: 'สี', en: 'Colour' },
  addPicker: { th: '+ เพิ่มตัวเลือก', en: '+ Add picker' },
  pickerName: { th: 'ชื่อตัวเลือก', en: 'Picker name' },
  pickerValuesPrompt: {
    th: 'กรอกค่าของแบบที่มีอยู่ (เว้นว่างได้)',
    en: "Fill in the existing versions' values (can be left blank)",
  },
  removePicker: { th: 'ลบตัวเลือก', en: 'Remove picker' },
  needsAttention: { th: 'ต้องแก้ไข', en: 'Needs attention' },
  attentionNoVersions: { th: 'ยังไม่มีแบบ', en: 'No versions yet' },
  attentionMissingMeasurement: { th: 'ขาดขนาดตัวเลข', en: 'Missing a measurement' },
  attentionMissingPick: { th: 'ขาดตัวเลือก', en: 'Missing a pick' },
  duplicatePicks: { th: '{label} มีอยู่แล้ว', en: '{label} already exists' },
  pickRequired: { th: 'เลือกให้ครบทุกตัวเลือก', en: 'Fill in every picker' },
  addPickersFirst: {
    th: 'เพิ่มตัวเลือก (ไซส์ สี ฯลฯ) ก่อนเพิ่มแบบที่สอง',
    en: 'Add pickers (size, colour…) before a second version',
  },
  removePickerClash: {
    th: 'ลบไม่ได้: {a} กับ {b} จะซ้ำกัน',
    en: "Can't remove: {a} and {b} would become identical",
  },
  confirmDeleteProduct: {
    th: 'ลบสินค้านี้และทุกแบบ? ลบแล้วกู้คืนไม่ได้',
    en: 'Delete this product and all its versions? This cannot be undone.',
  },
  pickFirst: { th: 'เลือก {names} ก่อน', en: 'Pick {names} first' },
  noVersions: { th: 'ยังไม่มีแบบ เพิ่มแบบแรกได้เลย', en: 'No versions yet. Add the first one.' },
  editProduct: { th: 'จัดการสินค้า', en: 'Manage product' },
  // Catalogue Stage 2a — folders
  allItems: { th: 'ทั้งหมด', en: 'All items' },
  folders: { th: 'โฟลเดอร์', en: 'Folders' },
  newMenu: { th: '+ สร้าง ▾', en: '+ New ▾' },
  newFolder: { th: 'โฟลเดอร์ใหม่', en: 'New folder' },
  folderNamePrompt: { th: 'ชื่อโฟลเดอร์', en: 'Folder name' },
  renameFolder: { th: 'เปลี่ยนชื่อ', en: 'Rename' },
  deleteFolder: { th: 'ลบโฟลเดอร์', en: 'Delete folder' },
  confirmDeleteFolder: {
    th: 'ลบโฟลเดอร์ “{name}”? ของข้างในจะย้ายไปอยู่ที่ {target} ไม่มีสินค้าใดถูกลบ',
    en: 'Delete folder “{name}”? Everything inside moves to {target}. No product is deleted.',
  },
  topLevel: { th: 'ระดับบนสุด', en: 'Top level' },
  moveTo: { th: 'ย้ายไปที่…', en: 'Move to…' },
  currentPlace: { th: 'อยู่ที่นี่', en: 'here now' },
  moreActions: { th: 'ตัวเลือกเพิ่มเติม', en: 'More actions' },
  folderCycle: {
    th: 'ย้ายโฟลเดอร์ไปไว้ในตัวเองหรือในโฟลเดอร์ย่อยของตัวเองไม่ได้',
    en: "A folder can't go inside itself or one of its own folders",
  },
  invalidFolderName: { th: 'ชื่อโฟลเดอร์ต้องยาว 1–60 ตัวอักษร', en: 'Folder names must be 1–60 characters' },
  emptyFolder: { th: 'ยังไม่มีสินค้าในโฟลเดอร์นี้', en: 'No products in this folder yet' },

  // Catalogue Stage 2b — find
  searchProducts: { th: 'ค้นหาชื่อสินค้า', en: 'Search product names' },
  tags: { th: 'แท็ก', en: 'Tags' },
  filterByTag: { th: '+ กรองด้วยแท็ก', en: '+ Filter by tag' },
  addTagPlaceholder: { th: 'เพิ่มแท็ก แล้วกด Enter', en: 'Add a tag, then press Enter' },
  removeTag: { th: 'เอาแท็ก {name} ออก', en: 'Remove tag {name}' },
  invalidProductName: { th: 'ชื่อสินค้าต้องยาว 1–120 ตัวอักษร', en: 'Product names must be 1–120 characters' },
  invalidPickerName: { th: 'ชื่อตัวเลือกต้องยาว 1–30 ตัวอักษร', en: 'Option names must be 1–30 characters' },
  invalidPickerValues: { th: 'ค่าตัวเลือกไม่ถูกต้อง (ยาวได้ไม่เกิน 60 ตัวอักษร)', en: 'Invalid option values (up to 60 characters each)' },
  invalidTagName: { th: 'ชื่อแท็กต้องยาว 1–30 ตัวอักษร', en: 'Tag names must be 1–30 characters' },
  sortLabel: { th: 'เรียงตาม', en: 'Sort' },
  sortNewest: { th: 'ใหม่สุด', en: 'Newest' },
  sortOldest: { th: 'เก่าสุด', en: 'Oldest' },
  sortNameAZ: { th: 'ชื่อ ก–ฮ, A–Z', en: 'Name A–Z' },
  sortNameZA: { th: 'ชื่อ ฮ–ก, Z–A', en: 'Name Z–A' },
  noMatches: { th: 'ไม่พบสินค้าที่ตรงกับตัวกรอง', en: 'No products match these filters' },
  clearFilters: { th: 'ล้างตัวกรอง', en: 'Clear filters' },
  // --- Reliability fixes (2026-10-26) ---
  // Fit check rate limit (#5)
  fitTooManyChecks: {
    th: 'ตรวจบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่',
    en: 'Too many checks in a short time. Please wait a minute and try again.',
  },
  // Shop-rule loading in the garment form (#6, #7)
  presetLoading: { th: 'กำลังโหลด…', en: 'Loading…' },
  presetUnavailable: { th: 'กฎของร้าน (โหลดไม่สำเร็จ)', en: 'Shop rule (could not load)' },
  presetRuleStillLoading: {
    th: 'กำลังโหลดกฎของร้าน รอสักครู่แล้วติ๊กอีกครั้ง',
    en: 'Your shop rules are still loading. Wait a moment, then tick this again.',
  },
  presetRuleUnavailable: {
    th: 'โหลดกฎของร้านไม่สำเร็จ จึงเริ่มจากกฎนี้ไม่ได้ รีเฟรชหน้านี้ หรือเลือกทรงมาตรฐานก่อนแล้วติ๊กอีกครั้ง',
    en: 'Could not load your shop rules, so this cannot start from them. Refresh the page, or pick a built-in profile first and tick this again.',
  },
  // Garment validation (#9)
  categoryInvalid: { th: 'ประเภทเสื้อผ้าไม่ถูกต้อง', en: 'Invalid category' },
  fitProfileInvalid: { th: 'ทรงการตัดไม่ถูกต้อง', en: 'Invalid fit profile' },
  sizeLabelInvalid: { th: 'ไซส์ไม่ถูกต้อง', en: 'Invalid size' },
  measurementInvalid: { th: 'ค่าไม่ถูกต้อง: {dim}', en: 'Invalid value: {dim}' },
  requestInvalid: { th: 'ข้อมูลไม่ถูกต้อง', en: 'Invalid request' },
  itemNotFound: { th: 'ไม่พบรายการนี้ อาจถูกลบไปแล้ว', en: 'Not found. It may have been deleted.' },
  picksInvalid: { th: 'ตัวเลือกของสินค้าไม่ถูกต้อง', en: 'Invalid version choices' },
  loadFailed: { th: 'โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่', en: 'Could not load. Please try again.' },
  deleteFailed: { th: 'ลบไม่สำเร็จ กรุณาลองใหม่', en: 'Delete failed. Please try again.' },
  fitRuleOrderGoodFrom: {
    th: 'ค่า "พอดีตั้งแต่" ต้องไม่น้อยกว่าค่า "แน่นเกินไป"',
    en: '"Good fit from" must not be lower than "Too tight".',
  },
  fitRuleOrderGoodTo: {
    th: 'ค่า "ถึง" ต้องมากกว่าค่า "พอดีตั้งแต่"',
    en: '"To" must be greater than "Good fit from".',
  },
  // Colour / fabric save failure (#11)
  colourFabricNotSavedCreate: {
    th: 'บันทึกเสื้อผ้าแล้ว แต่บันทึกสีหรือข้อมูลเนื้อผ้าไม่สำเร็จ กรุณาเปิดแก้ไขแล้วใส่สีและเนื้อผ้าอีกครั้ง',
    en: 'The garment was saved, but its colours or fabric details were not. Open it with Edit and add them again.',
  },
  colourFabricNotSavedEdit: {
    th: 'บันทึกเสื้อผ้าแล้ว แต่บันทึกสีหรือข้อมูลเนื้อผ้าไม่สำเร็จ กรุณากดบันทึกอีกครั้ง',
    en: 'The garment was saved, but its colours or fabric details were not. Press Save again.',
  },
  // Catalogue Stage 3 — finishing
  create: { th: 'สร้าง', en: 'Create' },
  close: { th: 'ปิด', en: 'Close' },
  renameFolderTitle: { th: 'เปลี่ยนชื่อโฟลเดอร์', en: 'Rename folder' },
  dragHint: { th: 'ลากไปวางบนโฟลเดอร์ทางซ้ายเพื่อย้าย', en: 'Drop on a folder on the left to move it' },
  dropAlreadyHere: { th: 'อยู่ที่นี่อยู่แล้ว', en: 'Already here' },
  movedTo: { th: 'ย้าย “{name}” ไปที่ {target} แล้ว', en: 'Moved “{name}” to {target}' },
  valueOrderLabel: { th: 'ลำดับที่ลูกค้าเห็น', en: 'Order shoppers see' },
  reorderValues: { th: 'จัดลำดับ', en: 'Reorder' },
  doneReorder: { th: 'เสร็จแล้ว', en: 'Done' },
  moveValueUp: { th: 'เลื่อน {value} ขึ้น', en: 'Move {value} up' },
  moveValueDown: { th: 'เลื่อน {value} ลง', en: 'Move {value} down' },
  manageTags: { th: 'จัดการแท็ก', en: 'Manage tags' },
  tagNameLabel: { th: 'ชื่อแท็ก', en: 'Tag name' },
  renameTag: { th: 'เปลี่ยนชื่อ', en: 'Rename' },
  renameTagNamed: { th: 'เปลี่ยนชื่อแท็ก {name}', en: 'Rename tag {name}' },
  deleteTagNamed: { th: 'ลบแท็ก {name}', en: 'Delete tag {name}' },
  tagUsedOn: { th: 'ใช้กับสินค้า {n} รายการ', en: 'On {n} products' },
  tagUnused: { th: 'ยังไม่ได้ใช้กับสินค้าใด', en: 'Not on any product' },
  confirmDeleteTag: { th: 'ลบแท็ก “{name}”? แท็กนี้จะถูกเอาออกจากสินค้า {n} รายการ ตัวสินค้าไม่ถูกลบ', en: 'Delete tag “{name}”? It comes off {n} products. No product is deleted.' },
  tagNameTaken: { th: 'มีแท็กชื่อ “{name}” อยู่แล้ว กรุณาใช้ชื่ออื่น', en: 'A tag called “{name}” already exists. Please choose another name.' },
  noTagsYet: { th: 'ยังไม่มีแท็ก', en: 'No tags yet' },
} as const;

export type StringKey = keyof typeof t;
export function th(key: StringKey): string { return t[key].th; }
export function en(key: StringKey): string { return t[key].en; }
