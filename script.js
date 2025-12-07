// Application State
let currentSection = null; // 'order-book', 'ordered', or 'delivered'
let editingRecordId = null; // ID of record being edited, null if adding new

// Section configuration
const sections = {
    'order-book': {
        title: 'Order Book',
        status: 'pending'
    },
    'ordered': {
        title: 'Ordered',
        status: 'ordered'
    },
    'delivered': {
        title: 'Delivered',
        status: 'delivered'
    }
};

// Navigation Functions
function showView(viewId) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    // Show the requested view
    const view = document.getElementById(viewId);
    if (view) {
        view.classList.add('active');
    }
}

function navigateToMain() {
    currentSection = null;
    editingRecordId = null;
    showView('main-menu');
}

function navigateToSection(sectionKey) {
    currentSection = sectionKey;
    editingRecordId = null;
    const section = sections[sectionKey];
    const icons = {
        'order-book': '📋',
        'ordered': '📦',
        'delivered': '✅'
    };
    document.getElementById('section-title').innerHTML = `<span style="font-size: 1.2em; margin-right: 10px;">${icons[sectionKey]}</span>${section.title}`;
    showView('section-page');
}

function navigateToViewRecords() {
    showView('view-records-page');
    displayRecords();
}

function navigateBackFromViewRecords() {
    showView('section-page');
}

function navigateToAddRecord() {
    editingRecordId = null;
    document.getElementById('form-title').textContent = 'Add New Record';
    document.getElementById('record-form').reset();
    // Set default status based on current section
    if (currentSection) {
        const section = sections[currentSection];
        document.getElementById('status').value = section.status;
    }
    showView('form-page');
}

function navigateToEditRecord(recordId) {
    editingRecordId = recordId;
    document.getElementById('form-title').textContent = 'Edit Record';
    const record = getRecordById(recordId);
    if (record) {
        populateForm(record);
    }
    showView('form-page');
}

function navigateBackFromForm() {
    editingRecordId = null;
    document.getElementById('record-form').reset();
    showView('section-page');
}

function navigateToReport() {
    showView('report-page');
    document.getElementById('report-form').reset();
    document.getElementById('report-results').style.display = 'none';
}

// Data Management Functions (localStorage)
function getStorageKey() {
    return 'bricks-records';
}

function getAllRecords() {
    const recordsJson = localStorage.getItem(getStorageKey());
    return recordsJson ? JSON.parse(recordsJson) : [];
}

function saveAllRecords(records) {
    localStorage.setItem(getStorageKey(), JSON.stringify(records));
}

function getRecordById(id) {
    const records = getAllRecords();
    return records.find(record => record.id === id);
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// CRUD Operations
function createRecord(recordData) {
    const records = getAllRecords();
    const newRecord = {
        id: generateId(),
        customerName: recordData.customerName,
        phoneNo: recordData.phoneNo,
        place: recordData.place,
        brick6inchCount: parseInt(recordData.brick6inchCount) || 0,
        brick8inchCount: parseInt(recordData.brick8inchCount) || 0,
        dateOfOrder: recordData.dateOfOrder,
        dateOfDelivery: recordData.dateOfDelivery,
        status: recordData.status
    };
    records.push(newRecord);
    saveAllRecords(records);
    return newRecord;
}

function updateRecord(id, recordData) {
    const records = getAllRecords();
    const index = records.findIndex(record => record.id === id);
    if (index !== -1) {
        records[index] = {
            ...records[index],
            customerName: recordData.customerName,
            phoneNo: recordData.phoneNo,
            place: recordData.place,
            brick6inchCount: parseInt(recordData.brick6inchCount) || 0,
            brick8inchCount: parseInt(recordData.brick8inchCount) || 0,
            dateOfOrder: recordData.dateOfOrder,
            dateOfDelivery: recordData.dateOfDelivery,
            status: recordData.status
        };
        saveAllRecords(records);
        return records[index];
    }
    return null;
}

function deleteRecord(id) {
    if (confirm('Are you sure you want to delete this record?')) {
        const records = getAllRecords();
        const filteredRecords = records.filter(record => record.id !== id);
        saveAllRecords(filteredRecords);
        displayRecords(); // Refresh the display
    }
}

function getRecordsByStatus(status) {
    const records = getAllRecords();
    return records.filter(record => record.status === status);
}

// Display Functions
function displayRecords() {
    if (!currentSection) return;
    
    const section = sections[currentSection];
    const records = getRecordsByStatus(section.status);
    const tbody = document.getElementById('records-tbody');
    const noRecords = document.getElementById('no-records');
    
    tbody.innerHTML = '';
    
    if (records.length === 0) {
        noRecords.classList.add('show');
        return;
    }
    
    noRecords.classList.remove('show');
    
    records.forEach(record => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(record.customerName)}</td>
            <td>${escapeHtml(record.phoneNo)}</td>
            <td>${escapeHtml(record.place)}</td>
            <td>${record.brick6inchCount}</td>
            <td>${record.brick8inchCount}</td>
            <td>${formatDate(record.dateOfOrder)}</td>
            <td>${formatDate(record.dateOfDelivery)}</td>
            <td><span class="status-badge status-${record.status}">${capitalizeFirst(record.status)}</span></td>
            <td>
                <button class="action-btn edit-btn" onclick="navigateToEditRecord('${record.id}')">✏️ Edit</button>
                <button class="action-btn delete-btn" onclick="deleteRecord('${record.id}')">🗑️ Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    // Update view records title
    const icons = {
        'order-book': '📋',
        'ordered': '📦',
        'delivered': '✅'
    };
    document.getElementById('view-records-title').innerHTML = `${icons[currentSection]} ${section.title} - View Records`;
}

function populateForm(record) {
    document.getElementById('customerName').value = record.customerName || '';
    document.getElementById('phoneNo').value = record.phoneNo || '';
    document.getElementById('place').value = record.place || '';
    document.getElementById('brick6inchCount').value = record.brick6inchCount || 0;
    document.getElementById('brick8inchCount').value = record.brick8inchCount || 0;
    document.getElementById('dateOfOrder').value = record.dateOfOrder || '';
    document.getElementById('dateOfDelivery').value = record.dateOfDelivery || '';
    document.getElementById('status').value = record.status || 'pending';
}

// Form Handling
function handleFormSubmit(event) {
    event.preventDefault();
    
    const formData = {
        customerName: document.getElementById('customerName').value.trim(),
        phoneNo: document.getElementById('phoneNo').value.trim(),
        place: document.getElementById('place').value.trim(),
        brick6inchCount: document.getElementById('brick6inchCount').value,
        brick8inchCount: document.getElementById('brick8inchCount').value,
        dateOfOrder: document.getElementById('dateOfOrder').value,
        dateOfDelivery: document.getElementById('dateOfDelivery').value,
        status: document.getElementById('status').value
    };
    
    // Validation
    if (!formData.customerName || !formData.phoneNo || !formData.place) {
        alert('Please fill in all required fields.');
        return;
    }
    
    if (editingRecordId) {
        // Update existing record
        updateRecord(editingRecordId, formData);
    } else {
        // Create new record
        createRecord(formData);
    }
    
    // Navigate back to section page
    navigateBackFromForm();
    
    // If we were viewing records, refresh them
    if (document.getElementById('view-records-page').classList.contains('active')) {
        displayRecords();
    }
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Report Functions
function handleReportSubmit(event) {
    event.preventDefault();
    
    const fromDate = document.getElementById('fromDate').value;
    const toDate = document.getElementById('toDate').value;
    
    if (!fromDate || !toDate) {
        alert('Please select both from and to dates.');
        return;
    }
    
    if (new Date(fromDate) > new Date(toDate)) {
        alert('From date cannot be later than to date.');
        return;
    }
    
    generateReport(fromDate, toDate);
}

function generateReport(fromDate, toDate) {
    const records = getAllRecords();
    
    // Filter records by date of delivery within the date range
    const filteredRecords = records.filter(record => {
        if (!record.dateOfDelivery) return false;
        const deliveryDate = new Date(record.dateOfDelivery);
        const from = new Date(fromDate);
        const to = new Date(toDate);
        
        // Set time to start/end of day for proper comparison
        from.setHours(0, 0, 0, 0);
        to.setHours(23, 59, 59, 999);
        deliveryDate.setHours(12, 0, 0, 0);
        
        return deliveryDate >= from && deliveryDate <= to;
    });
    
    // Calculate totals
    let total6inch = 0;
    let total8inch = 0;
    
    filteredRecords.forEach(record => {
        total6inch += parseInt(record.brick6inchCount) || 0;
        total8inch += parseInt(record.brick8inchCount) || 0;
    });
    
    const totalBricks = total6inch + total8inch;
    
    // Display results
    document.getElementById('total6inch').textContent = total6inch.toLocaleString();
    document.getElementById('total8inch').textContent = total8inch.toLocaleString();
    document.getElementById('totalBricks').textContent = totalBricks.toLocaleString();
    
    // Display details table
    displayReportDetails(filteredRecords, fromDate, toDate);
    
    // Show results section
    document.getElementById('report-results').style.display = 'block';
    
    // Scroll to results
    document.getElementById('report-results').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function displayReportDetails(records, fromDate, toDate) {
    const detailsContainer = document.getElementById('report-details');
    
    if (records.length === 0) {
        detailsContainer.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">No records found for the selected date range.</p>';
        return;
    }
    
    let html = `
        <h3 style="margin-bottom: 15px;">Records from ${formatDate(fromDate)} to ${formatDate(toDate)}</h3>
        <table>
            <thead>
                <tr>
                    <th>Customer Name</th>
                    <th>Phone No</th>
                    <th>Place</th>
                    <th>6" Bricks</th>
                    <th>8" Bricks</th>
                    <th>Date of Delivery</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    records.forEach(record => {
        html += `
            <tr>
                <td>${escapeHtml(record.customerName)}</td>
                <td>${escapeHtml(record.phoneNo)}</td>
                <td>${escapeHtml(record.place)}</td>
                <td>${record.brick6inchCount}</td>
                <td>${record.brick8inchCount}</td>
                <td>${formatDate(record.dateOfDelivery)}</td>
                <td><span class="status-badge status-${record.status}">${capitalizeFirst(record.status)}</span></td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    detailsContainer.innerHTML = html;
}

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    // Start with main menu
    navigateToMain();
});

