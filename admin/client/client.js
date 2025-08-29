const apiBaseUrl = 'http://localhost:3000/fields';
let editingFieldId = null;

// Получение и отображение полей
async function fetchFields() {
	try {
			const response = await fetch(apiBaseUrl);
			const fields = await response.json();
			const fieldsList = document.getElementById('fieldsList');
			fieldsList.innerHTML = ''; // Очищаем список перед добавлением новых элементов

			fields.forEach(field => {
				const li = document.createElement('li');
				li.innerHTML = `
					<div id="pole-container">
						<div>
							${field.order_index}. ${field.field_type === 'header' ? `${field.label}` : field.label} (${field.field_type})<br>
							${field.is_required ? 'Обязательное поле' : 'Необязательное поле'}<br>
							${field.field_type === 'dropdown' ? `Значения: ${JSON.parse(field.dropdown_values).join(', ')}` : ''}
							${field.field_type === 'radio' ? `Значения: ${JSON.parse(field.radio_values).join(', ')}` : ''}
						</div>
						<div class="button-container">
								<button class="edit-btn" onclick="editField(${field.id}, '${field.label}', '${field.field_type}', ${field.order_index}, '${field.dropdown_values}', ${field.is_required}, '${field.radio_values}')">Редактировать</button>
								<button class="delete-btn" onclick="deleteField(${field.id})">Удалить</button>					
						</div>
						<!--<div class="button-container">
								<button class="move-up-btn" onclick="moveField(${field.id}, 'up')">↑</button>
								<button class="move-down-btn" onclick="moveField(${field.id}, 'down')">↓</button>	
						</div> -->
					</div>	
						`;
				fieldsList.appendChild(li);
		});
		
	} catch (error) {
			console.error('Ошибка при получении полей:', error);
	}
}


// Перемещение поля
async function moveField(id, direction) {
	console.log(`Функция moveField вызвана с id: ${id}, direction: ${direction}`);
	try {
			const response = await fetch(apiBaseUrl);
			const fields = await response.json();
			console.log('Текущие поля:', fields);

			const fieldIndex = fields.findIndex(field => field.id === id);
			console.log(`Индекс поля: ${fieldIndex}`);

			if (fieldIndex === -1) {
					console.error('Поле не найдено');
					return;
			}

			const field = fields[fieldIndex];
			let previousField, nextField;
			let updates = []; // Объявляем переменную updates

			if (direction === 'up') {
					if (fieldIndex > 0) {
							previousField = fields[fieldIndex - 1];
							console.log(`Перемещение ${field.label} вверх.`);
							// Меняем порядок
							field.order_index -= 1;
							previousField.order_index += 1;

							updates.push({ id: field.id, order_index: field.order_index });
							updates.push({ id: previousField.id, order_index: previousField.order_index });
					} else {
							console.error('Перемещение вверх невозможно (поле уже на верхней позиции)');
							return;
					}
			} else if (direction === 'down') {
					if (fieldIndex < fields.length - 1) {
							nextField = fields[fieldIndex + 1];
							console.log(`Перемещение ${field.label} вниз.`);
							// Меняем порядок
							field.order_index += 1;
							nextField.order_index -= 1;

							updates.push({ id: field.id, order_index: field.order_index });
							updates.push({ id: nextField.id, order_index: nextField.order_index });
					} else {
							console.error('Перемещение вниз невозможно (поле уже на нижней позиции)');
							return;
					}
			} else {
					console.error('Некорректное направление перемещения');
					return;
			}

			console.log('Обновления перед отправкой на сервер:', updates); // Теперь updates определена

			const updateResponse = await fetch(`${apiBaseUrl}/order`, {
					method: 'PUT',
					headers: {
							'Content-Type': 'application/json'
					},
					body: JSON.stringify(updates)
			});

			if (!updateResponse.ok) {
					const errorText = await updateResponse.text(); // Получаем текст ошибки
					console.error('Ошибка при обновлении порядка полей:', errorText);
					throw new Error('Ошибка при обновлении порядка полей');
			}

			fetchFields(); // Обновляем список полей
	} catch (error) {
			console.error('Ошибка при перемещении поля:', error);
	}
}


// Добавление нового поля или обновление существующего
document.getElementById('fieldForm').addEventListener('submit', async (event) => {
	event.preventDefault();
	const label = document.getElementById('label').value.trim();
	const field_type = document.getElementById('field_type').value;
	let order_index = document.getElementById('order_index').value.trim();
	const is_required = document.getElementById('is_required').checked;
	let dropdown_values = null;
	let radio_values = null;

	// Обработка значений для выпадающего списка
	if (field_type === 'dropdown') {
			dropdown_values = JSON.stringify(document.getElementById('dropdown_values').value.split(',').map(value => value.trim()));
	}

	// Обработка значений для радиокнопок
	if (field_type === 'radio') {
			radio_values = JSON.stringify(document.getElementById('radio_values').value.split(',').map(value => value.trim()));
	}

	// Валидация обязательных полей
	if (is_required && !label) {
			alert('Пожалуйста, заполните название поля, так как оно является обязательным.');
			return;
	}

	if (is_required && field_type === '') {
			alert('Пожалуйста, выберите тип поля, так как это обязательное поле.');
			return;
	}

	// Если порядок не указан, получаем максимальный порядок из базы данных
	if (order_index === '') {
			const response = await fetch(apiBaseUrl);
			const fields = await response.json();
			const maxOrderIndex = Math.max(...fields.map(field => field.order_index), 0);
			order_index = maxOrderIndex + 1; // Устанавливаем порядок на 1 больше максимального
	}

	const data = { label, field_type, order_index, dropdown_values, is_required, radio_values };

	try {
			if (editingFieldId) {
					await fetch(`${apiBaseUrl}/${editingFieldId}`, {
							method: 'PUT',
							headers: {
									'Content-Type': 'application/json'
							},
							body: JSON.stringify(data)
					});
					editingFieldId = null; // Сбрасываем идентификатор редактируемого поля
					document.getElementById('submitButton').innerText = 'Добавить поле'; // Сбрасываем текст кнопки
			} else {
					const response = await fetch(apiBaseUrl, {
							method: 'POST',
							headers: {
									'Content-Type': 'application/json'
							},
							body: JSON.stringify(data)
					});

					// Обработка ошибок
					if (!response.ok) {
							const errorMessage = await response.text(); // Получаем текст ошибки
							alert(errorMessage); // Показываем пользователю сообщение об ошибке
							return; // Выходим из функции, чтобы не сбрасывать форму
					}
			}

			document.getElementById('fieldForm').reset();
			document.getElementById('dropdownValuesContainer').style.display = 'none';
			document.getElementById('radioValuesContainer').style.display = 'none';
			fetchFields(); // Обновляем список полей
	} catch (error) {
			console.error('Ошибка при добавлении/обновлении поля:', error);
	}
});


// Редактирование поля
function editField(id, label, field_type, order_index, dropdown_values, is_required, radio_values) {
	document.getElementById('label').value = label;
	document.getElementById('field_type').value = field_type;
	document.getElementById('order_index').value = order_index;
	document.getElementById('is_required').checked = is_required;
	if (field_type === 'dropdown') {
			document.getElementById('dropdown_values').value = dropdown_values ? JSON.parse(dropdown_values).join(', ') : '';
			document.getElementById('dropdownValuesContainer').style.display = 'block';
			document.getElementById('radioValuesContainer').style.display = 'none';
	} else if (field_type === 'radio') {
			document.getElementById('radio_values').value = radio_values ? JSON.parse(radio_values).join(', ') : '';
			document.getElementById('radioValuesContainer').style.display = 'block';
			document.getElementById('dropdownValuesContainer').style.display = 'none';
	} else {
			document.getElementById('dropdownValuesContainer').style.display = 'none';
			document.getElementById('radioValuesContainer').style.display = 'none';
	}
	editingFieldId = id; 
	document.getElementById('submitButton').innerText = 'Сохранить изменения';
	window.scrollTo(0, 0);
}

// Удаление поля
async function deleteField(id) {
	const confirmed = confirm('Вы уверены, что хотите удалить это поле?');
	if (!confirmed) return; 
	try {
			await fetch(`${apiBaseUrl}/${id}`, {
					method: 'DELETE'
			});
			fetchFields(); 
	} catch (error) {
			console.error('Ошибка при удалении поля:', error);
	}
}

// Очистка полей
function clearFields() {
	document.getElementById('fieldForm').reset(); // Сбрасываем форму
	document.getElementById('dropdownValuesContainer').style.display = 'none'; // Скрываем контейнеры
	document.getElementById('radioValuesContainer').style.display = 'none';
	editingFieldId = null; // Сбрасываем идентификатор редактируемого поля
	document.getElementById('submitButton').innerText = 'Добавить поле'; // Сбрасываем текст кнопки
}

// Маски полей
function fieldTypeChanged() {
	const fieldType = document.getElementById('field_type').value;
	document.getElementById('dropdownValuesContainer').style.display = 'none';
	document.getElementById('radioValuesContainer').style.display = 'none'; // Скрываем оба контейнера по умолчанию

	if (fieldType === 'dropdown') {
			document.getElementById('dropdownValuesContainer').style.display = 'block'; // Показываем контейнер для выпадающего списка
	} else if (fieldType === 'radio') {
			document.getElementById('radioValuesContainer').style.display = 'block'; // Показываем контейнер для радиокнопок
	}

	const maskOptionsContainer = document.getElementById('maskOptionsContainer');
	maskOptionsContainer.innerHTML = ''; // Очистить предыдущие поля

	if (fieldType === 'phone') {
			maskOptionsContainer.innerHTML = '<input type="text" id="phone" name="phone" placeholder="Телефон" />';
			$('#phone').inputmask({ mask: '+375 (99) 999-99-99' }); // Установка маски для телефона
	} else if (fieldType === 'passport') {
			maskOptionsContainer.innerHTML = '<input type="text" id="passport" name="passport" placeholder="Паспорт" />';
			$('#passport').inputmask({ mask: '9999999a999aa9' }); // Установка маски для паспорта
	}
}

// Инициализация
fetchFields();

