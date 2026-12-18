function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["ID", "الاسم الكامل", "CIN", "الهاتف", "الفرع", "الصفة", "التكوين", "التاريخ"]);
  }
  sheet.appendRow([data.memberId, data.fullName, data.cin, data.phone, data.branch, data.role, data.training, data.date]);

  // إنشاء ملف Google Doc تلقائي لكل منخرط
  var doc = DocumentApp.create("استمارة منخرط - " + data.memberId + " - " + data.fullName);
  var body = doc.getBody();
  body.appendParagraph("المنظمة المغربية للإغاثة والإنقاذ - جهة الدار البيضاء سطات (O.M.S.A)");
  body.appendParagraph("الرقم التسلسلي: " + data.memberId);
  body.appendParagraph("الاسم الكامل: " + data.fullName);
  body.appendParagraph("رقم البطاقة الوطنية: " + data.cin);
  body.appendParagraph("رقم الهاتف: " + data.phone);
  body.appendParagraph("الفرع: " + data.branch);
  body.appendParagraph("الصفة والتكوين: " + data.role + " - " + data.training);
  body.appendParagraph("تاريخ التسجيل: " + data.date);
  doc.saveAndClose();

  return ContentService.createTextOutput(JSON.stringify({ status: "success", id: data.memberId }))
    .setMimeType(ContentService.MimeType.JSON);
}
