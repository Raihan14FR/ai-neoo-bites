// GOOGLE APPS SCRIPT YANG SUDAH DIPERBAIKI:

function doPost(e) {
  // LOG UNTUK DEBUG
  Logger.log('📨 doPost called');
  Logger.log('Parameter e:', e ? 'exists' : 'undefined');
  
  try {
    // CEK JIKA e TIDAK ADA
    if (!e) {
      Logger.log('⚠️ e is undefined, checking for test call');
      return ContentService
        .createTextOutput(JSON.stringify({
          success: false,
          error: 'No data received',
          message: 'The request body is empty'
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // CEK JIKA postData TIDAK ADA
    if (!e.postData) {
      Logger.log('⚠️ e.postData is undefined');
      return ContentService
        .createTextOutput(JSON.stringify({
          success: false,
          error: 'No postData in request',
          message: 'Make sure to send JSON data in the request body'
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    Logger.log('📦 postData type:', e.postData.type);
    Logger.log('📦 postData length:', e.postData.contents.length);
    Logger.log('📦 postData contents (first 500 chars):', 
               e.postData.contents.substring(0, Math.min(500, e.postData.contents.length)));
    
    // PARSE JSON DATA
    let jsonData;
    try {
      jsonData = JSON.parse(e.postData.contents);
      Logger.log('✅ JSON parsed successfully');
    } catch (parseError) {
      Logger.log('❌ JSON Parse Error:', parseError.toString());
      return ContentService
        .createTextOutput(JSON.stringify({
          success: false,
          error: 'Invalid JSON format: ' + parseError.toString(),
          message: 'Send valid JSON data'
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // EXTRACT DATA - FLEXIBLE FORMAT
    let data = {};
    
    if (jsonData.data) {
      // Format: { data: { ... } }
      data = jsonData.data;
      Logger.log('📊 Using data from jsonData.data');
    } else if (jsonData.initial_feedback || jsonData.initial) {
      // Format: { initial_feedback: "...", ... }
      data = jsonData;
      Logger.log('📊 Using jsonData directly');
    } else {
      Logger.log('❌ No valid data structure found');
      return ContentService
        .createTextOutput(JSON.stringify({
          success: false,
          error: 'Invalid data structure',
          message: 'Data should be in {data: {...}} format or have feedback fields',
          received_data: jsonData
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    Logger.log('📊 Extracted data:', JSON.stringify(data).substring(0, 500));
    
    // OPEN GOOGLE SHEET
    const SPREADSHEET_ID = '1gly-KNrOdbpbZVimaEe1thlyX82N0Y4jcrgt87-ar2A';
    Logger.log('📁 Opening spreadsheet:', SPREADSHEET_ID);
    
    let spreadsheet;
    try {
      spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      Logger.log('✅ Spreadsheet opened successfully');
    } catch (sheetError) {
      Logger.log('❌ Spreadsheet Error:', sheetError.toString());
      return ContentService
        .createTextOutput(JSON.stringify({
          success: false,
          error: 'Cannot open spreadsheet: ' + sheetError.toString(),
          message: 'Check spreadsheet ID and permissions',
          spreadsheet_id: SPREADSHEET_ID
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // GET OR CREATE SHEET
    let sheet = spreadsheet.getSheetByName('Feedback');
    if (!sheet) {
      Logger.log('📄 Creating new Feedback sheet');
      sheet = spreadsheet.insertSheet('Feedback');
      
      // SET HEADERS
      const headers = [
        'Timestamp', 'Tanggal', 'Waktu', 
        'Masukan Utama', 'Follow-up', 'Masukan Tambahan',
        'Sentimen', 'Tipe Feedback', 'Session ID', 
        'Device Info', 'Status'
      ];
      
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      
      // FORMAT HEADERS
      const headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setBackground('#FF6FB1');
      headerRange.setFontColor('#FFFFFF');
      headerRange.setFontWeight('bold');
      
      // FREEZE HEADER ROW
      sheet.setFrozenRows(1);
      
      Logger.log('✅ Sheet created with headers');
    }
    
    // PREPARE ROW DATA
    const now = new Date();
    const rowData = [
      now.toISOString(),
      data.date || Utilities.formatDate(now, 'Asia/Jakarta', 'dd/MM/yyyy'),
      data.time || Utilities.formatDate(now, 'Asia/Jakarta', 'HH:mm:ss'),
      data.initial_feedback || data.initial || '',
      data.follow_up_feedback || data.followUp || '',
      data.additional_feedback || data.additional || '',
      data.sentiment || 'netral',
      data.feedback_type || data.feedbackType || 'utama',
      data.session_id || data.sessionId || '',
      data.device || (navigator ? navigator.userAgent.substring(0, 100) : 'Server Side') || '',
      'Online'
    ];
    
    Logger.log('📝 Row data prepared');
    
    // APPEND ROW
    const lastRow = sheet.getLastRow();
    sheet.getRange(lastRow + 1, 1, 1, rowData.length).setValues([rowData]);
    
    // AUTO-RESIZE COLUMNS
    sheet.autoResizeColumns(1, rowData.length);
    
    Logger.log('✅ Data saved at row:', lastRow + 1);
    Logger.log('✅ Total rows in sheet:', sheet.getLastRow());
    
    // RETURN SUCCESS
    return ContentService
      .createTextOutput(JSON.stringify({
        success: true,
        message: 'Data saved successfully to Google Sheets',
        row: lastRow + 1,
        total_rows: sheet.getLastRow(),
        sheet_url: `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit#gid=${sheet.getSheetId()}`,
        timestamp: now.toISOString(),
        saved_data: {
          initial_feedback: rowData[3].substring(0, 50) + (rowData[3].length > 50 ? '...' : ''),
          sentiment: rowData[6]
        }
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    Logger.log('❌ UNEXPECTED ERROR:', error.toString());
    Logger.log('❌ Stack trace:', error.stack);
    
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        error: error.toString(),
        stack_trace: error.stack,
        message: 'Internal server error',
        timestamp: new Date().toISOString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  Logger.log('📨 doGet called');
  
  const result = {
    status: 'active',
    service: 'Neoo Bites Feedback API',
    version: '2.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      POST: '/exec - Save feedback data',
      GET: '/exec - Get API status'
    },
    instructions: {
      method: 'POST',
      headers: 'Content-Type: application/json',
      body_format: '{ "data": { "initial_feedback": "...", "sentiment": "..." } }'
    },
    spreadsheet: {
      id: '1gly-KNrOdbpbZVimaEe1thlyX82N0Y4jcrgt87-ar2A',
      url: 'https://docs.google.com/spreadsheets/d/1gly-KNrOdbpbZVimaEe1thlyX82N0Y4jcrgt87-ar2A/edit'
    }
  };
  
  return ContentService
    .createTextOutput(JSON.stringify(result, null, 2))
    .setMimeType(ContentService.MimeType.JSON);
}

// TEST FUNCTION FOR MANUAL TESTING
function testSave() {
  Logger.log('🧪 Running manual test...');
  
  const testData = {
    data: {
      initial_feedback: 'TEST MANUAL: Produk Neoo Bites enak banget!',
      follow_up_feedback: 'TEST: Pelayanan cepat dan ramah',
      sentiment: 'positif',
      date: Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd/MM/yyyy'),
      time: Utilities.formatDate(new Date(), 'Asia/Jakarta', 'HH:mm:ss'),
      session_id: 'test_manual_' + new Date().getTime(),
      feedback_type: 'test'
    }
  };
  
  const mockEvent = {
    postData: {
      contents: JSON.stringify(testData),
      type: 'application/json'
    }
  };
  
  Logger.log('🧪 Mock event created');
  const result = doPost(mockEvent);
  Logger.log('🧪 Test result:', result.getContent());
  
  return result.getContent();
}

// FUNCTION TO VIEW LOGS
function viewLogs() {
  const logs = [];
  const startTime = new Date(Date.now() - 3600000); // Last hour
  
  // Get execution logs
  const executions = ScriptApp.getProjectTriggers();
  
  return {
    message: 'Log viewer',
    timestamp: new Date().toISOString(),
    log_count: logs.length,
    logs: logs.slice(0, 10) // Last 10 logs
  };
}

// FUNCTION TO CLEAR SHEET (FOR TESTING)
function clearTestData() {
  const SPREADSHEET_ID = '1gly-KNrOdbpbZVimaEe1thlyX82N0Y4jcrgt87-ar2A';
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName('Feedback');
  
  if (!sheet) {
    return 'No Feedback sheet found';
  }
  
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).clearContent();
    return `Cleared ${lastRow - 1} rows of data`;
  }
  
  return 'No data to clear';
}