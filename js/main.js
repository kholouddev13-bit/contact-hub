var STORAGE_KEY = 'contacthub_contacts';
var contacts = [];
var editingId = null;
var avatarColors = ['#7c3aed', '#2563eb', '#059669', '#d97706', '#dc2626', '#0891b2', '#c026d3'];


function loadContacts() {
  var raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    contacts = JSON.parse(raw);
  } else {
    contacts = [];
  }
}

function saveContacts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}
function getInitials(name) {
  var parts = name.trim().split(/\s+/);
  var firstLetter = '';
  var secondLetter = '';

  if (parts[0] && parts[0].length > 0) {
    firstLetter = parts[0][0];
  }
  if (parts[1] && parts[1].length > 0) {
    secondLetter = parts[1][0];
  }

  return (firstLetter + secondLetter).toUpperCase();
}

function colorForId(id) {
  var sum = 0;
  var idText = String(id);

  for (var i = 0; i < idText.length; i++) {
    sum = sum + idText.charCodeAt(i);
  }

  var colorIndex = sum % avatarColors.length;
  return avatarColors[colorIndex];
}


function escapeHtml(str) {
  if (!str) {
    return '';
  }

  var result = '';
  for (var i = 0; i < str.length; i++) {
    var ch = str[i];
    if (ch === '&') {
      result += '&amp;';
    } else if (ch === '<') {
      result += '&lt;';
    } else if (ch === '>') {
      result += '&gt;';
    } else if (ch === '"') {
      result += '&quot;';
    } else if (ch === "'") {
      result += '&#39;';
    } else {
      result += ch;
    }
  }
  return result;
}





function countFavorites() {
  var count = 0;
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite) {
      count++;
    }
  }
  return count;
}

function countEmergency() {
  var count = 0;
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].emergency) {
      count++;
    }
  }
  return count;
}


function getFilteredContacts(searchTerm) {
  var result = [];
  var term = searchTerm.toLowerCase();

  for (var i = 0; i < contacts.length; i++) {
    var c = contacts[i];
    var name = c.name.toLowerCase();
    var phone = c.phone.toLowerCase();
    var email = (c.email || '').toLowerCase();

    if (name.indexOf(term) !== -1 || phone.indexOf(term) !== -1 || email.indexOf(term) !== -1) {
      result.push(c);
    }
  }

  return result;
}


function getFavoriteContacts() {
  var result = [];
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite) {
      result.push(contacts[i]);
    }
  }
  return result;
}


function getEmergencyContacts() {
  var result = [];
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].emergency) {
      result.push(contacts[i]);
    }
  }
  return result;
}


function findContactById(id) {
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id === id) {
      return contacts[i];
    }
  }
  return null;
}

function findContactIndexById(id) {
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id === id) {
      return i;
    }
  }
  return -1;
}

function render() {
  var listEl = document.getElementById('contactsList');
  var emptyEl = document.getElementById('emptyState');
  var searchTerm = document.getElementById('searchInput').value.trim().toLowerCase();

  var filtered = getFilteredContacts(searchTerm);

  
  document.getElementById('statTotal').textContent = contacts.length;
  document.getElementById('statFavorites').textContent = countFavorites();
  document.getElementById('statEmergency').textContent = countEmergency();


  var contactWord = 'contacts';
  if (contacts.length === 1) {
    contactWord = 'contact';
  }
  document.getElementById('contactsSub').textContent =
    'Manage and organize your ' + contacts.length + ' ' + contactWord;

  
  if (filtered.length === 0) {
    listEl.innerHTML = '';

    if (contacts.length === 0) {
      emptyEl.querySelector('h5').textContent = 'No contacts found';
      emptyEl.querySelector('p').textContent = 'Click "Add Contact" to get started';
    } else {
      emptyEl.querySelector('h5').textContent = 'No matching contacts';
      emptyEl.querySelector('p').textContent = 'Try a different name, phone, or email';
    }
    emptyEl.style.display = 'block';
  } else {
    
    emptyEl.style.display = 'none';

    var cardsHtml = '';
    for (var i = 0; i < filtered.length; i++) {
      cardsHtml += renderContactCard(filtered[i]);
    }
    listEl.innerHTML = cardsHtml;
  }


  renderSidePanel('favoritesList', getFavoriteContacts(), 'No favorites yet');
  renderSidePanel('emergencyList', getEmergencyContacts(), 'No emergency contacts');
}


function renderContactCard(c) {
  var color = colorForId(c.id);

  
  var favoriteBadge = '';
  if (c.favorite) {
    favoriteBadge = '<span class="badge-group badge-fav"><i class="bi bi-star-fill"></i> Favorite</span>';
  }

  var emergencyBadge = '';
  if (c.emergency) {
    emergencyBadge = '<span class="badge-group badge-emg"><i class="bi bi-heart-pulse-fill"></i> Emergency</span>';
  }

  var emailLine = '';
  if (c.email) {
    emailLine = '<div class="contact-meta"><i class="bi bi-envelope"></i> ' + escapeHtml(c.email) + '</div>';
  }

  var addressLine = '';
  if (c.address) {
    addressLine = '<div class="contact-meta"><i class="bi bi-geo-alt"></i> ' + escapeHtml(c.address) + '</div>';
  }

  var mailButton = '';
  if (c.email) {
    mailButton = '<a class="icon-btn mail-btn" href="mailto:' + escapeHtml(c.email) + '" title="Email"><i class="bi bi-envelope-fill"></i></a>';
  }

  var favoriteClass = '';
  if (c.favorite) {
    favoriteClass = 'active-fav';
  }

  var emergencyClass = '';
  if (c.emergency) {
    emergencyClass = 'active-emg';
  }

  var cardClass = '';
  if (c.emergency) {
    cardClass = 'is-emergency';
  }

  return (
    '<div class="contact-card ' + cardClass + '">' +
      '<div class="d-flex align-items-start justify-content-between flex-wrap gap-3">' +
        '<div class="d-flex align-items-center gap-3">' +
          '<div class="contact-avatar" style="background:' + color + ';">' + getInitials(c.name) + '</div>' +
          '<div>' +
            '<div class="d-flex align-items-center gap-2 flex-wrap">' +
              '<div class="contact-name">' + escapeHtml(c.name) + '</div>' +
              '<span class="badge-group">' + escapeHtml(c.group) + '</span>' +
              favoriteBadge +
              emergencyBadge +
            '</div>' +
            '<div class="contact-meta"><i class="bi bi-telephone"></i> ' + escapeHtml(c.phone) + '</div>' +
            emailLine +
            addressLine +
          '</div>' +
        '</div>' +
        '<div class="d-flex align-items-center gap-2 contact-actions">' +
          '<a class="icon-btn call-btn" href="tel:' + escapeHtml(c.phone) + '" title="Call"><i class="bi bi-telephone-fill"></i></a>' +
          mailButton +
          '<button class="icon-btn ' + favoriteClass + '" onclick="toggleFavorite(\'' + c.id + '\')" title="Toggle Favorite"><i class="bi bi-star-fill"></i></button>' +
          '<button class="icon-btn ' + emergencyClass + '" onclick="toggleEmergency(\'' + c.id + '\')" title="Toggle Emergency"><i class="bi bi-heart-pulse-fill"></i></button>' +
          '<button class="icon-btn edit-btn" onclick="openEditModal(\'' + c.id + '\')" title="Edit"><i class="bi bi-pencil-fill"></i></button>' +
          '<button class="icon-btn del-btn" onclick="deleteContact(\'' + c.id + '\')" title="Delete"><i class="bi bi-trash-fill"></i></button>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}


function renderSidePanel(elId, list, emptyText) {
  var el = document.getElementById(elId);

  if (list.length === 0) {
    el.innerHTML = '<div class="side-empty">' + emptyText + '</div>';
    return;
  }

  var html = '';
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    html +=
      '<div class="mini-contact">' +
        '<div class="mini-avatar" style="background:' + colorForId(c.id) + ';">' + getInitials(c.name) + '</div>' +
        '<div class="flex-grow-1">' +
          '<div class="mini-name">' + escapeHtml(c.name) + '</div>' +
          '<div class="mini-phone">' + escapeHtml(c.phone) + '</div>' +
        '</div>' +
        '<a class="icon-btn call-btn" style="width:34px;height:34px;font-size:.85rem;" href="tel:' + escapeHtml(c.phone) + '"><i class="bi bi-telephone-fill"></i></a>' +
      '</div>';
  }

  el.innerHTML = html;
}





function resetForm() {
  document.getElementById('contactForm').reset();
  document.getElementById('contactForm').classList.remove('was-validated');
  document.getElementById('contactId').value = '';
  document.getElementById('avatarPreview').innerHTML = '<i class="bi bi-person-fill"></i>';
  document.getElementById('avatarPreview').style.background = 'linear-gradient(135deg,var(--primary-light),var(--primary))';
}

function openAddModal() {
  editingId = null;
  resetForm();
  document.getElementById('modalTitleText').textContent = 'Add New Contact';
}


function openEditModal(id) {
  var c = findContactById(id);
  if (!c) {
    return;
  }

  editingId = id;
  resetForm();

  document.getElementById('modalTitleText').textContent = 'Edit Contact';
  document.getElementById('contactId').value = c.id;
  document.getElementById('fullName').value = c.name;
  document.getElementById('phoneNumber').value = c.phone;
  document.getElementById('emailAddress').value = c.email || '';
  document.getElementById('address').value = c.address || '';
  document.getElementById('groupSelect').value = c.group || 'Other';
  document.getElementById('isFavorite').checked = !!c.favorite;
  document.getElementById('isEmergency').checked = !!c.emergency;
  document.getElementById('avatarPreview').textContent = getInitials(c.name);
  document.getElementById('avatarPreview').style.background = colorForId(c.id);

  var modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('contactModal'));
  modal.show();
}




document.getElementById('saveContactBtn').addEventListener('click', function () {
  var form = document.getElementById('contactForm');
  var name = document.getElementById('fullName');
  var phone = document.getElementById('phoneNumber');
  var email = document.getElementById('emailAddress');


  name.setCustomValidity('');
  if (name.value.trim().length < 2) {
    name.setCustomValidity('invalid');
  }

  
  email.setCustomValidity('');
  if (email.value.trim() !== '' && !email.checkValidity()) {
    email.setCustomValidity('invalid');
  }


  if (!form.checkValidity()) {
    form.classList.add('was-validated');
    Swal.fire({
      icon: 'warning',
      title: 'Missing or invalid data',
      text: 'Please check the highlighted fields and try again.',
      confirmButtonColor: '#7c3aed'
    });
    return;
  }

 
  var newId = editingId;
  if (!newId) {
    newId = 'c_' + Date.now();
  }

  var data = {
    id: newId,
    name: name.value.trim(),
    phone: phone.value.trim(),
    email: email.value.trim(),
    address: document.getElementById('address').value.trim(),
    group: document.getElementById('groupSelect').value,
    favorite: document.getElementById('isFavorite').checked,
    emergency: document.getElementById('isEmergency').checked
  };

  if (editingId) {

    var idx = findContactIndexById(editingId);
    contacts[idx] = data;
  } else {
  
    contacts.push(data);
  }

  saveContacts();
  render();

  var modal = bootstrap.Modal.getInstance(document.getElementById('contactModal'));
  modal.hide();

  var successTitle = 'Contact added!';
  var successAction = 'added';
  if (editingId) {
    successTitle = 'Contact updated!';
    successAction = 'updated';
  }

  Swal.fire({
    icon: 'success',
    title: successTitle,
    text: data.name + ' has been ' + successAction + ' successfully.',
    confirmButtonColor: '#7c3aed',
    timer: 2200,
    timerProgressBar: true
  });

  editingId = null;
});

var fieldsToWatch = ['fullName', 'phoneNumber', 'emailAddress'];
for (var i = 0; i < fieldsToWatch.length; i++) {
  var fieldId = fieldsToWatch[i];
  document.getElementById(fieldId).addEventListener('input', function () {
    this.setCustomValidity('');
  });
}


document.getElementById('contactModal').addEventListener('hidden.bs.modal', function () {
  resetForm();
  editingId = null;
});




function deleteContact(id) {
  var c = findContactById(id);
  if (!c) {
    return;
  }

  Swal.fire({
    icon: 'warning',
    title: 'Are you sure?',
    text: 'Do you really want to delete "' + c.name + '"? This cannot be undone.',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#6b7280'
  }).then(function (result) {
    if (result.isConfirmed) {
      
      var remaining = [];
      for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].id !== id) {
          remaining.push(contacts[i]);
        }
      }
      contacts = remaining;

      saveContacts();
      render();

      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: '"' + c.name + '" has been removed.',
        confirmButtonColor: '#7c3aed',
        timer: 1800,
        timerProgressBar: true
      });
    }
  });
}




function toggleFavorite(id) {
  var c = findContactById(id);
  if (!c) {
    return;
  }

  c.favorite = !c.favorite;
  saveContacts();
  render();

  var title = 'Removed from Favorites';
  if (c.favorite) {
    title = 'Added to Favorites';
  }

  Swal.fire({
    icon: 'success',
    title: title,
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 1600,
    timerProgressBar: true
  });
}

function toggleEmergency(id) {
  var c = findContactById(id);
  if (!c) {
    return;
  }

  c.emergency = !c.emergency;
  saveContacts();
  render();

  var title = 'Removed from Emergency';
  if (c.emergency) {
    title = 'Marked as Emergency';
  }

  Swal.fire({
    icon: 'success',
    title: title,
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 1600,
    timerProgressBar: true
  });
}



document.getElementById('searchInput').addEventListener('input', render);


loadContacts();
render();
