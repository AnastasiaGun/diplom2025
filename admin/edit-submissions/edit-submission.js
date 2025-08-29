document.addEventListener("DOMContentLoaded", function () {
	const submissionId = new URLSearchParams(window.location.search).get('id');
	const submissionDataField = document.getElementById('submissionData');
	const submissionIdField = document.getElementById('submissionId');

	// Функция для загрузки данных по ID
	async function loadSubmissionData() {
			try {
					const response = await fetch(`http://localhost:3000/submissions/${submissionId}`);
					if (!response.ok) {
							throw new Error(`Ошибка: ${response.status}`);
					}
					const submission = await response.json();
					submissionIdField.value = submission.id;
					submissionDataField.value = submission.submission_data; // Предполагается, что submission_data - это строка JSON
					autoResizeTextarea(submissionDataField); // Вызываем функцию для установки высоты после загрузки данных
			} catch (error) {
					console.error('Ошибка при загрузке данных:', error);
					alert('Ошибка при загрузке данных. Пожалуйста, попробуйте позже.');
			}
	}

	// Функция для сохранения изменений
	async function saveChanges(event) {
			event.preventDefault();
			const updatedData = submissionDataField.value;

			try {
					const response = await fetch(`http://localhost:3000/submissions/${submissionId}`, {
							method: 'PUT',
							headers: {
									'Content-Type': 'application/json'
							},
							body: JSON.stringify({ submission_data: updatedData })
					});

					if (!response.ok) {
							throw new Error(`Ошибка: ${response.status}`);
					}

					alert('Данные успешно обновлены!');
					window.location.href = 'submissions.html'; // Вернуться к списку
			} catch (error) {
					console.error('Ошибка при сохранении данных:', error);
					alert('Ошибка при сохранении данных. Пожалуйста, попробуйте позже.');
			}
	}

	// Функция для автоматической подстройки высоты текстового поля
	function autoResizeTextarea(textarea) {
			textarea.style.height = 'auto'; // Сбрасываем высоту, чтобы получить правильный размер
			textarea.style.height = textarea.scrollHeight + 'px'; // Устанавливаем высоту в соответствии с содержимым
	}

	// Получаем текстовое поле и добавляем обработчик события
	submissionDataField.addEventListener('input', function () {
			autoResizeTextarea(this);
	});

	document.getElementById('editForm').addEventListener('submit', saveChanges);
	loadSubmissionData(); // Загружаем данные при загрузке страницы
});
