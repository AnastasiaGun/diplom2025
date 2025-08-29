const apiBaseUrl = 'http://localhost:3000/fields'; // URL для получения полей
const submitFormUrl = 'http://localhost:3000/submit-form'; // URL для отправки данных формы

// Функция для получения полей и создания формы
async function fetchFields() {
	try {
			const response = await fetch(apiBaseUrl);
			if (!response.ok) {
					throw new Error('Ошибка при получении полей формы');
			}
			
			const fields = await response.json();
			console.log('Полученные поля для формы:', fields);
			const dynamicForm = document.getElementById('dynamicForm');
			dynamicForm.innerHTML = ''; // Очистка формы перед добавлением новых полей

			fields.forEach(field => {
					const formGroup = document.createElement('div');

					if (field.field_type === 'header') {
							const headerElement = document.createElement('p');
							headerElement.className = 'header-label';
							headerElement.textContent = field.label;
							formGroup.appendChild(headerElement);
						/*  const separator = document.createElement('div');
							separator.className = 'header-separator';
							formGroup.appendChild(separator);*/ // Удалили div
					} else {
							const inputContainer = document.createElement('div');
							inputContainer.className = 'custom-field';
							
							let inputElement = createInputElement(field);
							
							const placeholder = document.createElement('span');
							placeholder.className = 'placeholder';
							placeholder.textContent = field.label;

						 if(field.field_type === 'radio'){
									inputContainer.appendChild(placeholder);
									if (inputElement) {
											inputContainer.appendChild(inputElement);
									}

							}else{
								 if (inputElement) {
											inputContainer.appendChild(inputElement);
									 }
									 inputContainer.appendChild(placeholder);
							}
						 
							formGroup.appendChild(inputContainer);
					}
					dynamicForm.appendChild(formGroup);
			});
			// Логируем содержимое формы после добавления полей
			console.log('Форма после добавления полей:', dynamicForm.innerHTML);
	} catch (error) {
			console.error('Ошибка:', error);
			document.getElementById('errorMessage').textContent = 'Не удалось загрузить поля формы. Пожалуйста, попробуйте позже.';
	}
}

// Функция для создания элемента ввода в зависимости от типа поля
function createInputElement(field) {
    let inputElement;

    switch (field.field_type) {
        case 'short_text':
            inputElement = document.createElement('input');
            inputElement.type = 'text';
            inputElement.name = field.label; // Устанавливаем имя для поля
            if (field.is_required) { // Добавляем атрибут required, если поле обязательно
                inputElement.required = true;
            }
            break;
        case 'long_text':
            inputElement = document.createElement('textarea');
            inputElement.name = field.label; // Устанавливаем имя для поля
            if (field.is_required) {
                inputElement.required = true;
            }
            break;
        case 'number':
            inputElement = document.createElement('input');
            inputElement.type = 'number';
            inputElement.name = field.label; // Устанавливаем имя для поля
            if (field.is_required) {
                inputElement.required = true;
            }
            break;
        case 'email':
            inputElement = document.createElement('input');
            inputElement.type = 'email';
            inputElement.name = field.label; // Устанавливаем имя для поля
            if (field.is_required) {
                inputElement.required = true;
            }
            break;
        case 'dropdown':
            inputElement = document.createElement('select');
            inputElement.name = field.label; // Устанавливаем имя для поля
            if (field.is_required) {
                inputElement.required = true;
            }
            const dropdownValues = JSON.parse(field.dropdown_values);
            dropdownValues.forEach(value => {
                const option = document.createElement('option');
                option.value = value;
                option.textContent = value;
                inputElement.appendChild(option);
            });
            break;
        case 'radio':
            const radioWrapper = document.createElement('div'); // Создаем контейнер для радиокнопок
            const radioValues = JSON.parse(field.radio_values);
            radioValues.forEach(value => {
                const radioInput = document.createElement('input');
                radioInput.type = 'radio';
                radioInput.name = field.label; // Устанавливаем имя для группы радиокнопок
                radioInput.value = value;
                if (field.is_required) {
                    radioInput.required = true; // Устанавливаем required для радиокнопок
                }
                const radioLabel = document.createElement('label');
                radioLabel.textContent = value;
                radioLabel.appendChild(radioInput);
                radioWrapper.appendChild(radioLabel); // Добавляем радиокнопки в контейнер
            });
            return radioWrapper; // Возвращаем контейнер с радиокнопками
        case 'phone':
            inputElement = document.createElement('input');
            inputElement.type = 'text';
            inputElement.name = field.label;
            if (field.is_required) {
                    inputElement.required = true;
            }
            inputElement.setAttribute('placeholder', 'Телефон');
            $(inputElement).inputmask({ mask: '+375 (99) 999-99-99' }); // Установка маски для телефона
            break;
        case 'passport':
            inputElement = document.createElement('input');
            inputElement.type = 'text';
            inputElement.name = field.label;
            if (field.is_required) {
                    inputElement.required = true;
            }
            inputElement.setAttribute('placeholder', 'Паспорт');
            $(inputElement).inputmask({ mask: '9999999a999aa9' }); // Установка маски для паспорта
            break;
        case 'header':
            const headerElement = document.createElement('h2'); // Используем h2 для заголовка
            headerElement.textContent = field.label; // Устанавливаем текст заголовка
            headerElement.style.display = 'none'; // Скрываем элемент
            return headerElement; // Возвращаем элемент заголовка
        case 'date':
            inputElement = document.createElement('input');
            inputElement.type = 'date';
            inputElement.name = field.label; // Устанавливаем имя для поля
            if (field.is_required) {
                inputElement.required = true;
            }
            break;
        default:
            console.warn('Неизвестный тип поля:', field.field_type);
            return null; // Пропуск неизвестных типов
    }

    return inputElement;
}


document.getElementById('submitForm').addEventListener('click', async (event) => {
    event.preventDefault();

    const dynamicForm = document.getElementById('dynamicForm');
    if (!dynamicForm.checkValidity()) {
            dynamicForm.reportValidity();
            return;
    }

    const formData = new FormData(dynamicForm);
    const data = {};
    formData.forEach((value, key) => {
            data[key] = value;
    });

    //  название шаблона по умолчанию
    data.templateName = 'PDF-application';

    const alignment = document.querySelector('.align-buttons button.active')?.dataset.alignment || 'justify';
    data.alignment = alignment;
    const fontSize = document.querySelector('.font-size-buttons button.active')?.dataset.size || '12';
    data.fontSize = fontSize;

    console.log('Данные для отправки:', data);

    try {
            const response = await fetch('/submit-form', { // Отправляем данные на /submit-form
                    method: 'POST',
                    headers: {
                            'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
            });

            if (response.ok) {
                    const submissionData = await response.json();
                    const submissionId = submissionData.id; // Получаем ID новой записи

                    // Отправляем запрос на генерацию PDF, передавая submissionId
                    const pdfResponse = await fetch('/generate-pdf', {
                            method: 'POST',
                            headers: {
                                    'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ ...data, submissionId }) // Добавляем submissionId
                    });

                    if (pdfResponse.ok) {
                            const pdfBlob = await pdfResponse.blob();
                            const pdfUrl = URL.createObjectURL(pdfBlob);
                            window.open(pdfUrl, '_blank');
                            console.log('PDF сгенерирован и открыт.');
                            //dynamicForm.reset(); // Убираем сброс формы
                    } else {
                            const message = await pdfResponse.text();
                            alert(message);
                            console.error('Ошибка при генерации PDF:', pdfResponse.statusText);
                            document.getElementById('errorMessage').textContent = 'Ошибка при генерации PDF. Пожалуйста, попробуйте еще раз.';
                    }
            } else {
                    const message = await response.text();
                    alert(message);
                    console.error('Ошибка при отправке формы:', response.statusText);
                    document.getElementById('errorMessage').textContent = 'Ошибка при отправке данных. Пожалуйста, проверьте ваше соединение и попробуйте снова.';
            }
    } catch (error) {
            console.error('Ошибка:', error);
            document.getElementById('errorMessage').textContent = 'Ошибка при отправке данных. Пожалуйста, проверьте ваше соединение и попробуйте снова.';
    }
});


// Инициализация
fetchFields();