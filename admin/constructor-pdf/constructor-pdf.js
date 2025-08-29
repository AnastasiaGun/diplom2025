document.addEventListener('DOMContentLoaded', () => {
	loadTemplates();
	loadLabels();
  // Добавляем слушатель событий на новую кнопку
  document.getElementById('insert-record-number').addEventListener('click', () => insertRecordNumber());
  document.getElementById('delete-template-button').addEventListener('click', deleteTemplate);
	document.getElementById('template-name').addEventListener('input', loadTemplateContent);
	document.getElementById('label-select').addEventListener('change', updateActiveButton);
		// Добавляем обработчики событий
document.querySelectorAll('.align-buttons button, .font-size-buttons button').forEach(button => {
	button.addEventListener('mouseover', () => {
			updateActiveButton();
	});
	button.addEventListener('mouseout', () => {
			const buttons = document.querySelectorAll('.align-buttons button, .font-size-buttons button');
			buttons.forEach(btn => btn.classList.remove('active'));
	});
});

document.getElementById('text-input').addEventListener('input', updateActiveButton);
document.getElementById('text-input').addEventListener('keyup', updateActiveButton);
document.getElementById('text-input').addEventListener('click', updateActiveButton);
});

async function deleteTemplate() {
    const templateName = document.getElementById('template-name').value;

		if (!templateName) {
			alert('Название шаблона не предоставлено.');
			return;
		}

    if (confirm(`Вы действительно хотите удалить шаблон "${templateName}"?`)) {
        try {
            const response = await fetch('/delete-template', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ table_name: templateName }) // Отправляем название шаблона для удаления
            });

            if (response.ok) {
							document.getElementById('text-input').value = '';
                alert(`Шаблон "${templateName}" успешно удален.`);
								loadTemplates();
            } else {
                const message = await response.text();
                alert(message);
                console.error('Ошибка при удалении шаблона:', response.statusText);
            }
        } catch (error) {
            console.error('Ошибка при удалении шаблона:', error);
						alert('Ошибка при удалении шаблона.');
        }
    }
}


async function loadLabels() {
	try {
			const response = await fetch('/get-labels');
			if (response.ok) {
					const labels = await response.json();
					const select = document.getElementById('label-select');
					select.innerHTML = '';
					labels.forEach(label => {
							const option = document.createElement('option');
							option.value = label.label;
							option.textContent = label.label;
							select.appendChild(option);
					});
			} else {
					console.error('Ошибка при загрузке меток:', await response.text());
			}
	} catch (error) {
			console.error('Ошибка при загрузке меток:', error);
	}
}

function insertLabel() {
	const textInput = document.getElementById('text-input');
	const start = textInput.selectionStart;
	const end = textInput.selectionEnd;
	const label = document.getElementById('label-select').value;

	if (label) {
			const beforeText = textInput.value.substring(0, start);
			const afterText = textInput.value.substring(end);
			const labelText = `===${label}===`;
			textInput.value = `${beforeText}${labelText}${afterText}`;
			textInput.selectionStart = textInput.selectionEnd = start + labelText.length;
			textInput.focus();
	}
}
function insertRecordNumber() {
    const textInput = document.getElementById('text-input');
    const start = textInput.selectionStart;
    const end = textInput.selectionEnd;
    const label = 'Номер записи';
    const labelText = `===${label}===`;
    const beforeText = textInput.value.substring(0, start);
    const afterText = textInput.value.substring(end);
    textInput.value = `${beforeText}${labelText}${afterText}`;
    textInput.selectionStart = textInput.selectionEnd = start + labelText.length;
    textInput.focus();
}

async function loadTemplates() {
	try {
			const response = await fetch('/get-templates');
			if (response.ok) {
					const templates = await response.json();
					const datalist = document.getElementById('template-list');
					datalist.innerHTML = '';
					templates.forEach(template => {
							const option = document.createElement('option');
							option.value = template.template_name;
							datalist.appendChild(option);
					});
			} else {
					console.error('Ошибка при загрузке шаблонов:', await response.text());
			}
	} catch (error) {
			console.error('Ошибка при загрузке шаблонов:', error);
	}
}

async function loadTemplateContent() {
	const templateName = document.getElementById('template-name').value;
	if (templateName) {
			try {
					const response = await fetch(`/get-template-content?templateName=${encodeURIComponent(templateName)}`);
					if (response.ok) {
							const content = await response.text();
							document.getElementById('text-input').value = content;
					} else {
							console.error('Ошибка при загрузке содержимого шаблона:', await response.text());
					}
			} catch (error) {
					console.error('Ошибка при загрузке содержимого шаблона:', error);
			}
	}
}
async function generatePDF() {
	const text = document.getElementById('text-input').value;
	const templateNameInput = document.getElementById('template-name').value;
	const alignment = document.querySelector('.align-buttons button.active')?.dataset.alignment || 'justify';
	const fontSize = document.querySelector('.font-size-buttons button.active')?.dataset.size || '12';

	// Очистка тегов перед сохранением в базу данных
	const cleanedText = clearTags(text);

	// Проверка, что templateName не пустой
	const templateName = templateNameInput.trim();
	if (!templateName) {
			alert('Название шаблона не предоставлено.');
			return;
	}

	try {
			const response = await fetch('/generate-pdf', { // ИСПОЛЬЗУЕМ /generate-pdf
					method: 'POST', // Используем POST
					headers: {
							'Content-Type': 'application/json'
					},
					body: JSON.stringify({ text: cleanedText, templateName, alignment, fontSize }) // Отправляем text и templateName
			});

			if (response.ok) {
					const pdfBlob = await response.blob();
					const pdfUrl = URL.createObjectURL(pdfBlob);
					window.open(pdfUrl, '_blank');
			} else {
				const message = await response.text();
				alert(message);
			}
	} catch (error) {
			console.error('Ошибка при генерации PDF:', error);
			alert('Ошибка при генерации PDF.');
	}
}

function clearTags(text) {
	const lines = text.split('\n');
	const cleanedLines = lines.map(line => {
			const matches = line.match(/<p class="text-align-(\w+)" style="font-size:\d+pt">(.*?)<\/p>/);
			if (matches) {
					return `<p class="text-align-${matches[1]}" style="font-size:${matches[2]}pt">${matches[2]}</p>`;
			}
			return line;
	});
	return cleanedLines.join('\n');
}

function alignText(alignment) {
	const textInput = document.getElementById('text-input');
	const start = textInput.selectionStart;
	const end = textInput.selectionEnd;

	if (start === end) {
			const lines = textInput.value.split('\n');
			const currentLineIndex = getCurrentLineIndex(textInput.value, start);
			lines[currentLineIndex] = updateLineAlignment(lines[currentLineIndex], alignment);
			textInput.value = lines.join('\n');
	} else {
			const beforeText = textInput.value.substring(0, start);
			const selectedText = textInput.value.substring(start, end);
			const afterText = textInput.value.substring(end);
			const updatedSelectedText = updateTextAlignment(selectedText, alignment);
			textInput.value = `${beforeText}${updatedSelectedText}${afterText}`;
	}

	const buttons = document.querySelectorAll('.align-buttons button');
	buttons.forEach(button => {
			button.classList.remove('active');
			if (button.dataset.alignment === alignment) {
					button.classList.add('active');
			}
	});
}

function setFontSize(size) {
	const textInput = document.getElementById('text-input');
	const start = textInput.selectionStart;
	const end = textInput.selectionEnd;

	if (start === end) {
			const lines = textInput.value.split('\n');
			const currentLineIndex = getCurrentLineIndex(textInput.value, start);
			lines[currentLineIndex] = updateLineFontSize(lines[currentLineIndex], size);
			textInput.value = lines.join('\n');
	} else {
			const beforeText = textInput.value.substring(0, start);
			const selectedText = textInput.value.substring(start, end);
			const afterText = textInput.value.substring(end);
			const updatedSelectedText = updateTextFontSize(selectedText, size);
			textInput.value = `${beforeText}${updatedSelectedText}${afterText}`;
	}

	const buttons = document.querySelectorAll('.font-size-buttons button');
	buttons.forEach(button => {
			button.classList.remove('active');
			if (button.dataset.size === size) {
					button.classList.add('active');
			}
	});
}

function getCurrentLineIndex(text, position) {
	const lines = text.split('\n');
	let charCount = 0;
	for (let i = 0; i < lines.length; i++) {
			charCount += lines[i].length + 1;
			if (charCount > position) {
					return i;
			}
	}
	return lines.length - 1;
}

function updateLineAlignment(line, alignment) {
	const matches = line.match(/<p class="text-align-\w+" style="font-size:\d+pt">(.*?)<\/p>/g);
	if (matches) {
			return `<p class="text-align-${alignment}" style="font-size:${matches[0].match(/font-size:(\d+)pt/)[1]}pt">${matches[0].replace(/<p class="text-align-\w+" style="font-size:\d+pt">(.*?)<\/p>/, '$1')}</p>`;
	}
	return `<p class="text-align-${alignment}">${line}</p>`;
}

function updateTextAlignment(text, alignment) {
	const lines = text.split('\n');
	const updatedLines = lines.map(line => updateLineAlignment(line, alignment));
	return updatedLines.join('\n');
}

function updateLineFontSize(line, size) {
	const matches = line.match(/<span style="font-size:\d+pt">(.*?)<\/span>/);
	if (matches) {
			const content = matches[1]; // Извлекаем содержимое между тегами <span>
			return `<span style="font-size:${size}pt">${content}</span>`;
	}
	return `<span style="font-size:${size}pt">${line}</span>`;
}

function updateTextFontSize(text, size) {
	const lines = text.split('\n');
	const updatedLines = lines.map(line => updateLineFontSize(line, size));
	return updatedLines.join('\n');
}

function addNewPage() {
	const textInput = document.getElementById('text-input');
	const start = textInput.selectionStart;
	const end = textInput.selectionEnd;
	const newPageMarker = '---NEW PAGE---';

	if (start === end) {
			const lines = textInput.value.split('\n');
			const currentLineIndex = getCurrentLineIndex(textInput.value, start);
			lines.splice(currentLineIndex + 1, 0, newPageMarker);
			textInput.value = lines.join('\n');
	} else {
			const beforeText = textInput.value.substring(0, end);
			const afterText = textInput.value.substring(end);
			textInput.value = `${beforeText}\n${newPageMarker}\n${afterText}`;
	}
}

function addIndent() {
	const textInput = document.getElementById('text-input');
	const start = textInput.selectionStart;
	const end = textInput.selectionEnd;
	const indentClass = 'indent';

	if (start === end) {
			const lines = textInput.value.split('\n');
			const currentLineIndex = getCurrentLineIndex(textInput.value, start);
			lines[currentLineIndex] = `<div class="${indentClass}">${lines[currentLineIndex]}</div>`;
			textInput.value = lines.join('\n');
	} else {
			const beforeText = textInput.value.substring(0, end);
			const afterText = textInput.value.substring(end);
			textInput.value = `${beforeText}\n<div class="${indentClass}">${afterText}</div>`;
	}
}
function updateActiveButton() {
	const textInput = document.getElementById('text-input');
	const start = textInput.selectionStart;
	const end = textInput.selectionEnd;

	const buttons = document.querySelectorAll('.align-buttons button, .font-size-buttons button');
	buttons.forEach(button => {
			button.classList.remove('active');
	});
	
	if (start !== end) return;
	
	const lines = textInput.value.split('\n');
	const currentLineIndex = getCurrentLineIndex(textInput.value, start);

	if (lines[currentLineIndex]) {
			const alignmentMatch = lines[currentLineIndex].match(/text-align-(\w+)/);
			if (alignmentMatch) {
					const alignment = alignmentMatch[1];
					document.querySelector(`.align-buttons button[data-alignment="${alignment}"]`)?.classList.add('active');
			}

			const fontSizeMatch = lines[currentLineIndex].match(/font-size:(\d+)pt/);
			if (fontSizeMatch) {
					const fontSize = fontSizeMatch[1];
					document.querySelector(`.font-size-buttons button[data-size="${fontSize}"]`)?.classList.add('active');
			}
	}
}