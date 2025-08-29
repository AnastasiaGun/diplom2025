const submissionsTableBody = document.querySelector('#submissionsTable tbody');
let submissions = []; // Хранит все записи
let filteredSubmissions = []; // Хранит отфильтрованные записи
let currentPage = 1; // Текущая страница
const recordsPerPage = 10; // Количество записей на странице
let totalPages = 0; 
let sortDirection = { id: 'asc', created_at: 'asc' }; // Направление сортировки

// Функция для получения данных из таблицы form_submissions
async function fetchSubmissions() {
    try {
        const response = await fetch('http://localhost:3000/submissions');
        if (!response.ok) {
            throw new Error(`HTTP ошибка! статус: ${response.status}`);
        }
        submissions = await response.json(); // Сохраняем все записи
        displaySubmissions();
    } catch (error) {
        console.error('Ошибка при получении данных:', error);
    }
}

// Функция для отображения данных в таблице
function displaySubmissions() {
    submissionsTableBody.innerHTML = '';

    // Используем отфильтрованные данные, если они есть
    const dataToDisplay = filteredSubmissions.length > 0 ? filteredSubmissions : submissions;

    // Рассчитываем индекс начала и конца для отображаемых записей
    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    const paginatedSubmissions = dataToDisplay.slice(startIndex, endIndex);

    paginatedSubmissions.forEach((submission) => {
        const truncatedData = submission.submission_data.length > 150 
            ? `${submission.submission_data.substring(0, 150)} ...` 
            : submission.submission_data;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${submission.id}</td>
            <td>${truncatedData}</td>
            <td>${new Date(submission.created_at).toLocaleString()}</td>
            <td><button class="edit-btn" onclick="editSubmission(${submission.id})">Редактировать</button></td>
            <td><button class="delete-btn" onclick="deleteSubmission(${submission.id})">Удалить</button></td>
            <td><button class="view-btn" onclick="showSubmissionData(${submission.id})">Просмотреть все данные</button></td>
        `;
        submissionsTableBody.appendChild(row);
    });

    updatePagination();
}

// Функция для сортировки таблицы
function sortTable(column) {
    if (column === 'id') {
        submissions.sort((a, b) => {
            return sortDirection.id === 'asc' ? a.id - b.id : b.id - a.id;
        });
        sortDirection.id = sortDirection.id === 'asc' ? 'desc' : 'asc';
    } else if (column === 'created_at') {
        submissions.sort((a, b) => {
            return sortDirection.created_at === 'asc' ? new Date(a.created_at) - new Date(b.created_at) : new Date(b.created_at) - new Date(a.created_at);
        });
        sortDirection.created_at = sortDirection.created_at === 'asc' ? 'desc' : 'asc';
    }

    // Обновление стрелок
    updateSortArrows(column);
    displaySubmissions(); // Обновляем отображение после сортировки
}

// Функция для обновления стрелок сортировки
function updateSortArrows(column) {
    const idSortArrow = document.getElementById('idSortArrow');
    const dateSortArrow = document.getElementById('dateSortArrow');

    if (column === 'id') {
        idSortArrow.innerHTML = sortDirection.id === 'asc' ? '&#8593;' : '&#8595;';
        dateSortArrow.innerHTML = '&#8595;'; // Сброс стрелки даты
    } else if (column === 'created_at') {
        dateSortArrow.innerHTML = sortDirection.created_at === 'asc' ? '&#8593;' : '&#8595;';
        idSortArrow.innerHTML = '&#8595;'; // Сброс стрелки ID
    }
}

// Функция для удаления записи
async function deleteSubmission(id) {
    const confirmed = confirm('Вы уверены, что хотите удалить эту запись?');
    if (!confirmed) return;

    try {
        await fetch(`http://localhost:3000/submissions/${id}`, { method: 'DELETE' });
        fetchSubmissions().then(displaySubmissions);
    } catch (error) {
        console.error('Ошибка при удалении записи из таблицы form_submissions:', error);
    }
}

// Функция для редактирования записи
function editSubmission(id) {
    window.location.href = `edit-submission.html?id=${id}`; // Переход на страницу редактирования
}

const modal = document.getElementById("myModal");
const myModalCloseButton = document.querySelector('#myModal .close');
const searchModalCloseButton = document.querySelector('#searchModal .close');

myModalCloseButton.onclick = function() {
    modal.style.display = "none";
};

searchModalCloseButton.onclick = function() {
    closeSearchModal();
};

window.onclick = function(event) {
    const searchModal = document.getElementById("searchModal");
    const myModal = document.getElementById("myModal");

    if (event.target == searchModal) {
        closeSearchModal();
    } else if (event.target == myModal) {
        myModal.style.display = "none";
    }
}

// Функция для получения данных конкретной записи
async function fetchSubmissionData(id) {
	try {
			const response = await fetch(`http://localhost:3000/submissions/${id}`);
			if (!response.ok) {
					throw new Error(`HTTP ошибка! статус: ${response.status}`);
			}
			const submission = await response.json();
			document.getElementById('fullData').textContent = JSON.stringify(submission, null, 2);
			document.getElementById('generateDuplicateButton').style.display = 'inline-block'; // Показываем кнопку
	} catch (error) {
			console.error('Ошибка при получении данных записи:', error);
			document.getElementById('fullData').textContent = 'Ошибка при получении данных записи: ' + error.message;
			document.getElementById('generateDuplicateButton').style.display = 'none'; // Скрываем кнопку в случае ошибки
	}
}

// Функция для открытия модального окна с данными конкретной записи
function showSubmissionData(id) {
    fetchSubmissionData(id).then(() => {
        modal.style.display = "block";
    });
}

// Функция для обновления состояния кнопок пагинации
function updatePagination() {
    totalPages = Math.ceil((filteredSubmissions.length > 0 ? filteredSubmissions : submissions).length / recordsPerPage);
    document.getElementById('pageInfo').innerText = `Страница ${currentPage} из ${totalPages}`;
    
    document.getElementById('prevPage').disabled = currentPage === 1; // Деактивировать кнопку "Назад" на первой странице
    document.getElementById('nextPage').disabled = currentPage === totalPages; // Деактивировать кнопку "Вперед" на последней странице
    
    document.getElementById('firstPage').disabled = currentPage === 1; // Деактивировать кнопку "В начало" на первой странице
    document.getElementById('lastPage').disabled = currentPage === totalPages; // Деактивировать кнопку "В конец" на последней странице
}

// Функция для изменения страницы
function changePage(direction) {
    if (direction === 0) {
        currentPage = 1;
    } else if (direction === totalPages) {
        currentPage = totalPages;
    } else {
        currentPage += direction;
    }
    displaySubmissions(); // Обновляем отображение записей
}

// Функция для открытия модального окна поиска
function openSearchModal(type) {
    document.getElementById('searchTitle').innerText = type === 'id' ? 'Поиск по ID' : 'Поиск по данным';
    document.getElementById('searchInput').value = '';
    document.getElementById('searchModal').style.display = 'block';
}

// Функция для закрытия модального окна поиска
function closeSearchModal() {
    document.getElementById('searchModal').style.display = 'none';
}

// Функция для выполнения поиска
function performSearch() {
    const searchValue = document.getElementById('searchInput').value.trim();
    const searchType = document.getElementById('searchTitle').innerText === 'Поиск по ID' ? 'id' : 'data';

    if (searchType === 'id') {
        filteredSubmissions = submissions.filter(submission => submission.id.toString() === searchValue);
    } else {
        filteredSubmissions = submissions.filter(submission => submission.submission_data.includes(searchValue));
    }

    currentPage = 1; // Сбрасываем на первую страницу
    displaySubmissions();
    closeSearchModal();
}

// Функция для сброса фильтров
function resetFilters() {
    filteredSubmissions = [];
    currentPage = 1; // Сбрасываем на первую страницу
    displaySubmissions();
}


// Функция для генерации PDF дубликата
async function generateDuplicatePDF() {
	const fullDataElement = document.getElementById('fullData');
	const submissionData = fullDataElement.textContent;
	
	if (!submissionData) {
			alert('Нет данных для генерации дубликата.');
			return;
	}

	 try {
		const submission = JSON.parse(fullDataElement.textContent);
	 const submissionId = submission.id;
	 const formData = JSON.parse(submission.submission_data);
			const pdfResponse = await fetch('/generate-pdf', {
					method: 'POST',
					headers: {
							'Content-Type': 'application/json'
					},
					body: JSON.stringify({ ...formData, submissionId, templateName:'PDF-application' })
			});

			if (pdfResponse.ok) {
					const pdfBlob = await pdfResponse.blob();
					const pdfUrl = URL.createObjectURL(pdfBlob);
					window.open(pdfUrl, '_blank');
					console.log('PDF дубликат сгенерирован и открыт.');
			} else {
				const message = await pdfResponse.text();
				alert(message);
					console.error('Ошибка при генерации PDF:', pdfResponse.statusText);
			}
	} catch (error) {
			console.error('Ошибка:', error);
			alert('Ошибка при генерации PDF.');
	}
}

// Инициализация
fetchSubmissions().then(() => {
    updatePagination();
    displaySubmissions();
});
