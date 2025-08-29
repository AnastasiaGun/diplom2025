const express = require('express');
const mysql = require('mysql');
const mysql2 = require('mysql2/promise');
const bodyParser = require('body-parser');
const cors = require('cors');
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const xlsx = require('xlsx');

const app = express();
const port = 3000;

// Настройка CORS и парсера
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());
app.use(express.static('public'));

// Подключение к базе данных
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'test'
});

db.connect(err => {
    if (err) {
        console.error('Ошибка подключения к базе данных (синхронное):', err);
        return;
    }
    console.log('Подключено к базе данных (синхронно)');
});

// Пул соединений для mysql2 (асинхронные запросы)
const dbPool = mysql2.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'test',
    connectionLimit: 20 
});


//--------------------------------------
// Обслуживание статических файлов 
app.use('/admin', express.static(path.join(__dirname, 'admin')));
app.use('/admin/constructor-pdf', express.static(path.join(__dirname, 'admin/constructor-pdf')));
app.use('/admin/constructor-table', express.static(path.join(__dirname, 'admin/constructor-table')));
app.use('/assets/css', express.static(path.join(__dirname, '/assets/css')));
app.use('/assets/img', express.static(path.join(__dirname, '/assets/img')));
app.use('admin/client', express.static(path.join(__dirname, 'admin/client')));
app.use('admin/edit-submissions', express.static(path.join(__dirname, 'admin/edit-submissions')));
app.use('admin/redact-user', express.static(path.join(__dirname, 'admin/redact-user')));
app.use('/student/form-display', express.static(path.join(__dirname, 'student/form-display')));
app.use('admin/export', express.static(path.join(__dirname, 'admin/export')));

// Обслуживание HTML-файла
app.get('/admin/dashboard', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/dashboard.html'));
});
app.get('/admin/login', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/login.html'));
});
app.get('/admin/registration', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/registration.html'));
});
app.get('/admin/client', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/constructor-pdf/client.html'));
});
app.get('/admin/constructor-pdf', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin/constructor-pdf/constructor-pdf.html'));
});
app.get('/admin/constructor-table', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/constructor-table/constructor-table.html'));
});
app.get('/admin/constructor-table', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/constructor-table/edit-table.html'));
});
app.get('/admin/constructor-table', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/constructor-table/view-table.html'));
});
app.get('/admin/edit-submissions', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/edit-submissions/edit-submissions.html'));
});
app.get('/admin/submissions', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/edit-submissions/submissions.html'));
});
app.get('/admin/redact-user', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/redact-user/redact.html'));
});
app.get('/admin/redact-user', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/redact-user/redact-user.html'));
});
app.get('/admin/export', (req, res) => {
	res.sendFile(path.join(__dirname, 'admin/export/export-form.html'));
});
app.get('/student/form-display', (req, res) => {
	res.sendFile(path.join(__dirname, 'student/form-display/form-display.html'));
});

//--------------------------------------


// Логирование запросов
app.use((req, res, next) => {
   
    next();
});

// API для получения полей
app.get('/fields', (req, res) => {
    db.query('SELECT * FROM form_fields ORDER BY order_index', (err, results) => {
        if (err) {
            console.error('Ошибка при получении полей:', err);
            return res.status(500).send('Ошибка сервера');
        }
        res.json(results);
    });
});

// API для добавления нового поля
app.post('/fields', (req, res) => {
	const { label, field_type, order_index, dropdown_values, is_required, radio_values } = req.body;

	// Проверка на уникальность названия поля
	db.query('SELECT * FROM form_fields WHERE label = ?', [label], (err, results) => {
			if (err) {
					console.error('Ошибка при проверке уникальности названия поля:', err);
					return res.status(500).send('Ошибка сервера');
			}
			
			if (results.length > 0) {
					return res.status(400).send('Поле с таким названием уже существует.');
			}

			const query = 'INSERT INTO form_fields (label, field_type, order_index, dropdown_values, is_required, radio_values) VALUES (?, ?, ?, ?, ?, ?)';
			db.query(query, [label, field_type, order_index, dropdown_values, is_required, radio_values], (err, results) => {
					if (err) {
							console.error('Ошибка при добавлении поля:', err);
							return res.status(500).send('Ошибка сервера');
					}
					res.json({ id: results.insertId, label, field_type, order_index, dropdown_values, is_required, radio_values });
			});
	});
});


// API для редактирования поля
app.put('/fields/:id', (req, res) => {
	const { id } = req.params;
	const { label, field_type, order_index, dropdown_values, is_required, radio_values } = req.body;
	const query = 'UPDATE form_fields SET label = ?, field_type = ?, order_index = ?, dropdown_values = ?, is_required = ?, radio_values = ? WHERE id = ?';
	db.query(query, [label, field_type, order_index, dropdown_values, is_required, radio_values, id], (err) => {
			if (err) {
					console.error('Ошибка при редактировании поля:', err);
					return res.status(500).send('Ошибка сервера');
			}
			res.sendStatus(204);
	});
});

// API для удаления поля
app.delete('/fields/:id', (req, res) => {
	const { id } = req.params;
	db.query('DELETE FROM form_fields WHERE id = ?', [id], (err) => {
			if (err) {
					console.error('Ошибка при удалении поля:', err);
					return res.status(500).send('Ошибка сервера');
			}
			res.sendStatus(204);
	});
});

// API для изменения порядка полей
app.put('/fields/order', (req, res) => {
	const orderUpdates = req.body; // массив объектов { id, order_index }
	const queries = orderUpdates.map(field => {
			return new Promise((resolve, reject) => {
					db.query('UPDATE form_fields SET order_index = ? WHERE id = ?', [field.order_index, field.id], (err) => {
							if (err) {
									console.error('Ошибка при обновлении поля с id:', field.id, err); // Отладка
									reject(err);
							} else {
									resolve();
							}
					});
			});
	});

	Promise.all(queries)
			.then(() => res.sendStatus(204))
			.catch(err => {
					console.error('Ошибка при изменении порядка полей:', err);
					res.status(500).send('Ошибка сервера');
			});
});


// API для обработки отправки данных формы
app.post('/submit-form', (req, res) => {
	const formData = req.body; // Получаем данные формы из тела запроса
	// Сохраняем данные формы в базу данных
	const submissionData = JSON.stringify(formData); // Преобразуем данные формы в JSON строку
	const createdAt = new Date(); // Получаем текущее время

	db.query('INSERT INTO form_submissions (submission_data, created_at) VALUES (?, ?)', [submissionData, createdAt], (err, results) => {
			if (err) {
					console.error('Ошибка при сохранении данных формы:', err);
					return res.status(500).send('Ошибка сервера');
			}
			// Отправляем успешный ответ с ID созданной записи
			res.status(200).json({id: results.insertId});
	});
});


// Функция для заполнения шаблона данными из формы
function fillTemplate(templateContent, formData) {
	let filledTemplate = templateContent;

	// Заменяем метки в шаблоне на данные из формы
	for (const key in formData) {
			const value = formData[key];
			filledTemplate = filledTemplate.replace(new RegExp(`===${key}===`, 'g'), value);
	}

	return filledTemplate;
}


// API для удаления записи из таблицы form_submissions
app.delete('/submissions/:id', (req, res) => {
  const submissionId = req.params.id;
  // Удаление записи из базы данных
  db.query('DELETE FROM form_submissions WHERE id = ?', [submissionId], (err) => {
    if (err) {
      console.error('Ошибка при удалении записи из таблицы form_submissions:', err);
      return res.status(500).send('Ошибка сервера');
    }
    res.sendStatus(204);
  });
});


// API для получения отправленных форм
app.get('/submissions', (req, res) => {
	db.query('SELECT * FROM form_submissions', (err, results) => {
			if (err) {
					console.error('Ошибка при получении отправленных форм:', err);
					return res.status(500).send('Ошибка сервера');
			}
			res.json(results);
	});
});
// app.get('/submissions', (req, res) => {
// 	const formId = req.query.form_id; // Предполагается, что у вас есть form_id
// 	const sql = 'SELECT * FROM form_submissions WHERE form_id = ?'; // Фильтруем по form_id

// 	db.query(sql, [formId], (err, submissions) => {
// 			if (err) {
// 					console.error('Ошибка при получении отправленных форм:', err);
// 					return res.status(500).send('Ошибка сервера');
// 			}

// 			// Получаем информацию о типах полей
// 			const fieldsSql = 'SELECT label, field_type FROM form_fields WHERE form_id = ?'; // Фильтруем по form_id
// 			db.query(fieldsSql, [formId], (fieldsErr, fields) => {
// 					if (fieldsErr) {
// 							console.error('Ошибка при получении информации о полях формы:', fieldsErr);
// 							return res.status(500).send('Ошибка сервера');
// 					}

// 					// Создаем объект, где ключ - это label, а значение - field_type
// 					const fieldTypes = {};
// 					fields.forEach(field => {
// 							fieldTypes[field.label] = field.field_type;
// 					});

// 					// Форматируем даты динамически
// 					const formattedSubmissions = submissions.map(submission => {
// 							for (const key in submission) {
// 									if (fieldTypes[key] === 'date' && submission[key]) {
// 											submission[key] = formatDate(submission[key]);
// 									}
// 							}
// 							return submission;
// 					});

// 					res.json(formattedSubmissions);
// 			});
// 	});
// });

// // Функция для форматирования даты
// function formatDate(dateString) {
// 	if(!dateString) return null;
// 	const date = new Date(dateString);
// 	const day = String(date.getDate()).padStart(2, '0');
// 	const month = String(date.getMonth() + 1).padStart(2, '0');
// 	const year = date.getFullYear();
// 	return `${day}.${month}.${year}`;
// }

// Маршрут для получения записи по ID
app.get('/submissions/:id', (req, res) => {
	const id = parseInt(req.params.id, 10);
	db.query('SELECT * FROM form_submissions WHERE id = ?', [id], (err, results) => {
			if (err) {
					console.error('Ошибка при получении записи по ID:', err);
					return res.status(500).send('Ошибка сервера');
			}
			if (results.length === 0) {
					return res.status(404).send('Запись не найдена');
			}
			res.json(results[0]); // Возвращаем первую запись
	});
});

// API для обновления отправленных форм
app.put('/submissions/:id', (req, res) => {
	const { id } = req.params;
	const { submission_data } = req.body;

	const query = 'UPDATE form_submissions SET submission_data = ? WHERE id = ?';
	db.query(query, [submission_data, id], (err) => {
			if (err) {
					console.error('Ошибка при обновлении записи:', err);
					return res.status(500).send('Ошибка сервера');
			}
			res.sendStatus(204);
	});
});




//----------------------------------------------------------для админ панель


// Секретный ключ для подписи токенов
const JWT_SECRET = 'dfsagnvsdjfg'; // Замените на свой секретный ключ

// API для регистрации пользователя
app.post('/register', (req, res) => {
    console.log('Данные регистрации:', req.body);
    const { full_name, login, password } = req.body;

    if (!full_name || !login || !password) {
        return res.status(400).send('Все поля обязательны для заполнения.');
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    db.query('SELECT * FROM users WHERE login = ?', [login], (err, results) => {
        if (err) {
            console.error('Ошибка при проверке уникальности логина:', err);
            return res.status(500).send('Ошибка сервера');
        }

        if (results.length > 0) {
            return res.status(400).send('Логин уже занят.');
        }

        const query = 'INSERT INTO users (full_name, login, password, status) VALUES (?, ?, ?, 0)';
        db.query(query, [full_name, login, hashedPassword], (err, results) => {
            if (err) {
                console.error('Ошибка при добавлении пользователя:', err);
                return res.status(500).send('Ошибка сервера');
            }
            res.status(201).json({ id: results.insertId, full_name, login, status: 0 });
        });
    });
});

// API для авторизации пользователя
app.post('/login', (req, res) => {
	const { login, password } = req.body;

	if (!login || !password) {
			return res.status(400).send('Все поля обязательны для заполнения.');
	}

	db.query('SELECT * FROM users WHERE login = ?', [login], (err, results) => {
			if (err) {
					console.error('Ошибка при поиске пользователя:', err);
					return res.status(500).send('Ошибка сервера');
			}

			if (results.length === 0) {
					return res.status(400).send('Неверный логин или пароль.');
			}

			const user = results[0];

			const isPasswordValid = bcrypt.compareSync(password, user.password);
			if (!isPasswordValid) {
					return res.status(400).send('Неверный логин или пароль.');
			}

			// Создание токена
			const token = jwt.sign({ id: user.id, full_name: user.full_name, status: user.status }, JWT_SECRET, { expiresIn: '1h' });

			// Отправка токена и имени пользователя в ответе
			res.json({ token, full_name: user.full_name });
	});
});


// Middleware для проверки токена
function authenticateToken(req, res, next) {
    const token = req.headers['authorization'] && req.headers['authorization'].split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
}

// Пример защищенного маршрута
app.get('/dashboard', authenticateToken, (req, res) => {
    res.json({ message: `Добро пожаловать, ${req.user.full_name}!`, status: req.user.status });
});









//////// --------------------------- для редактирования пользователей --------------------------


// Middleware
app.use(bodyParser.json());
app.use(express.static('redact-user')); // Папка с вашими HTML и JS файлами

// Получение всех пользователей
app.get('/api/users', (req, res) => {
	db.query('SELECT * FROM users', (err, results) => {
			if (err) {
					console.error('Ошибка при получении пользователей:', err);
					return res.status(500).send(err);
			}

			res.json(results);
	});
});


// Получение пользователя по ID
app.get('/api/users/:id', (req, res) => {
    const id = req.params.id;
    db.query('SELECT * FROM users WHERE id = ?', [id], (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results[0]);
    });
});

// Обновление пользователя
app.put('/api/users/:id', (req, res) => {
	const id = req.params.id;
	const { full_name, status } = req.body; // Убедитесь, что вы получаете только нужные поля

	db.query('UPDATE users SET full_name = ?, status = ? WHERE id = ?', [full_name, status, id], (err, results) => {
			if (err) {
					console.error('Ошибка при обновлении пользователя:', err); // Логирование ошибки
					return res.status(500).send(err); // Возврат 500 ошибки
			}
			res.sendStatus(200); // Успешное обновление
	});
});

// Удаление пользователя
app.delete('/api/users/:id', (req, res) => {
    const id = req.params.id;
    db.query('DELETE FROM users WHERE id = ?', [id], (err, results) => {
        if (err) return res.status(500).send(err);
        res.sendStatus(200);
    });
});






//---------------------------------pdf------------------------------------




let browser;

// Инициализация браузера при запуске сервера
async function initializeBrowser() {
    browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
}


async function generatePDF(templateContent, formData, alignment = 'justify', fontSize = '12') {
	let processedText = templateContent;

	 let submissionId = formData.submissionId;
			delete formData.submissionId;

	if(submissionId && submissionId !== 0 && submissionId !== '-'){
		const escapedKey = escapeRegExp('Номер записи');
			const regex = new RegExp(`===${escapedKey}===`, 'g');
		 processedText = processedText.replaceAll(regex, submissionId);

			} else if (submissionId === 0 || submissionId === '-') {
					const escapedKey = escapeRegExp('Номер записи');
					const regex = new RegExp(`===${escapedKey}===`, 'g');
					processedText = processedText.replaceAll(regex, '-');
			}
	// Обработка всех меток, включая Номер записи
	for (const key in formData) {
			if (formData.hasOwnProperty(key)) {
					let value = formData[key];
					const escapedKey = escapeRegExp(key);
					const regex = new RegExp(`===${escapedKey}===`, 'g');

					 if (value == null || value === "") {
							value = "-";
					}
					 processedText = processedText.replaceAll(regex, value);
			}
	}
	// ... остальная часть кода
			const sections = processedText.split('---NEW PAGE---').map((section) => {
			const formattedLines = section.split('\n').map(line => {
					// Заменяем текущий стиль на новый, если он существует
					if (line.includes('<p class="text-align-')) {
							return line.replace(/<p class="text-align-\w+" style="font-size:\d+pt">(.*?)<\/p>/, `<p class="text-align-${alignment}" style="font-size:${fontSize}pt; line-height: 1.2; margin: -.5px 0 0 0;">$1</p>`);
					} else {
							return `<p class="text-align-${alignment}" style="font-size:${fontSize}pt; line-height: 1.2; margin: -.5px 0 0 0;">${line}</p>`;
					}
			}).join('\n');

			return `<div class="page-section">${formattedLines}</div>`;
	}).join('\n');

	const page = await browser.newPage();
	await page.setContent(`
			<html>
			<head>
					<style>
							body {
									font-family: "Times New Roman", serif; /* Установка шрифта для PDF */
							}
							.text-align-left {
									text-align: left;
							}
							.text-align-center {
									text-align: center;
							}
							.text-align-right {
									text-align: right;
							}
							.text-align-justify {
									text-align: justify;
							}
							.page-section {
									page-break-after: always;
							}
							.indent {
									margin-left: 50%;
							}
					</style>
			</head>
			<body>
					${sections}
			</body>
			</html>
	`);

	// Генерируем уникальное имя файла для PDF
	const uniqueId = uuidv4();
	const pdfPath = path.join(os.tmpdir(), `${uniqueId}.pdf`);
	await page.pdf({
			path: pdfPath,
			format: 'A4',
			margin: {
					top: '1cm',
					right: '1cm',
					bottom: '1cm',
					left: '3cm'
			}
	});

	await page.close();
	return pdfPath;
}


// Функция для экранирования специальных символов RegExp
function escapeRegExp(string) {
	return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Обработка запроса на получение списка шаблонов
app.get('/get-templates', (req, res) => {
    const query = 'SELECT template_name FROM pdf_structure';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Ошибка при получении списка шаблонов:', err);
            return res.status(500).send('Ошибка при получении списка шаблонов.');
        }
        res.json(results);
    });
});

// Обработка запроса на получение содержимого шаблона
app.get('/get-template-content', (req, res) => {
    const templateName = req.query.templateName;
    if (!templateName) {
        return res.status(400).send('Название шаблона не предоставлено.');
    }
    const query = 'SELECT template_content FROM pdf_structure WHERE template_name = ?';
    db.query(query, [templateName], (err, results) => {
        if (err) {
            console.error('Ошибка при получении содержимого шаблона:', err);
            return res.status(500).send('Ошибка при получении содержимого шаблона.');
        }
        if (results.length > 0) {
            res.send(results[0].template_content);
        } else {
            res.status(404).send('Шаблон не найден.');
        }
    });
});


app.post('/generate-pdf', async (req, res) => {
	const { text, templateName, alignment, fontSize, ...formData } = req.body;

	if (!templateName) {
			return res.status(400).send('Название шаблона не предоставлено.');
	}

	try {
			let pdfPath;
			if (text) { // Запрос от конструктора
					const checkQuery = 'SELECT * FROM pdf_structure WHERE template_name = ?';
					const results = await new Promise((resolve, reject) => {
							db.query(checkQuery, [templateName], (err, results) => {
									if (err) {
											reject(err);
									}
									resolve(results);
							});
					});
					if (results.length > 0) {
							// Обновление существующего шаблона
							const updateQuery = 'UPDATE pdf_structure SET template_content = ?, created_at = CURRENT_TIMESTAMP WHERE template_name = ?';
							await new Promise((resolve, reject) => {
									db.query(updateQuery, [text, templateName], (updateErr, updateResults) => {
											if (updateErr) {
													reject(updateErr);
											}
											resolve()
									});
							});

					} else {
							// Создание нового шаблона
							const insertQuery = 'INSERT INTO pdf_structure (template_name, template_content) VALUES (?, ?)';
							await new Promise((resolve, reject) => {
									db.query(insertQuery, [templateName, text], (insertErr, insertResults) => {
											if (insertErr) {
													reject(insertErr);
											}
											resolve();
									});
							});
					}
					pdfPath = await generatePDF(text, {submissionId: 0}, alignment, fontSize); // Передаем submissionId = 0
			} else {  // Запрос от формы
					const submissionId = req.body.submissionId; // Добавляем получение ID из запроса
					if (!submissionId) {
							return res.status(400).send('ID записи не предоставлен.');
					}
					const query = 'SELECT template_content FROM pdf_structure WHERE template_name = ?';
					const results = await new Promise((resolve, reject) => {
							db.query(query, [templateName], (err, results) => {
									if (err) {
											reject(err);
									}
									resolve(results);
							});
					});
					if (results.length === 0) {
							return res.status(404).send('Шаблон не найден.');
					}
					const templateContent = results[0].template_content;
					pdfPath = await generatePDF(templateContent, {...formData, submissionId}, alignment, fontSize);
			}
			res.setHeader('Content-Type', 'application/pdf');
			res.setHeader('Content-Disposition', 'inline; filename="generated.pdf"');
			const fileStream = fs.createReadStream(pdfPath);
			fileStream.pipe(res);

			fileStream.on('end', () => {
					fs.unlink(pdfPath, (unlinkErr) => {
							if (unlinkErr) {
									console.error('Error deleting PDF:', unlinkErr);
							}
					});
			});

			fileStream.on('error', (err) => {
					console.error('Error sending PDF:', err);
					res.status(500).send('Ошибка при отправке PDF.');
			});

	} catch (err) {
			console.error('Ошибка при генерации PDF:', err);
			res.status(500).send('Ошибка при генерации PDF.');
	}
});




// Обработка запроса на получение списка меток
app.get('/get-labels', (req, res) => {
	const query = 'SELECT label FROM form_fields WHERE field_type != "header"'; // Измененный запрос
	db.query(query, (err, results) => {
			if (err) {
					console.error('Ошибка при получении списка меток:', err);
					return res.status(500).send('Ошибка при получении списка меток.');
			}
			res.json(results);
	});
});


app.post('/delete-template', (req, res) => {
	const { table_name } = req.body;
    const sql = 'DELETE FROM pdf_structure WHERE template_name = ?';
    db.query(sql, [table_name], (err, result) => {
        if (err) {
            console.error('Ошибка при удалении шаблона:', err);
            return res.status(500).json({ success: false, error: err.message }); // Return 500 on error
        }
        res.json({ success: true });
    });
});



//-----------------ГЕНЕРАТОР ТАБЛИЦ-------------------



app.post('/save-table', (req, res) => {
	const { table_name, table_table_jsonData } = req.body;
	const sql = 'INSERT INTO custom_tables (table_name, table_data) VALUES (?, ?)';
	db.query(sql, [table_name, table_table_jsonData], (err, result) => {
			if (err) {
					console.error('Ошибка при сохранении таблицы:', err);
					 res.json({ success: false, error: err.message });
			} else {
					res.json({ success: true });
			}
	});
});

app.post('/update-table', (req, res) => {
	const { table_name, table_table_jsonData } = req.body;
	console.log('Полученные данные для обновления:', { table_name, table_table_jsonData });
	const sql = 'UPDATE custom_tables SET table_data = ? WHERE table_name = ?';
	db.query(sql, [table_table_jsonData, table_name], (err, result) => {
			if (err) {
					console.error('Ошибка при обновлении таблицы:', err);
					res.json({ success: false, error: err.message });
			} else {
					res.json({ success: true });
			}
	});
});

app.get('/get-table', (req, res) => {
	const tableName = req.query.table_name;
	const sql = 'SELECT * FROM custom_tables WHERE table_name = ?';

	db.query(sql, [tableName], (err, results) => {
			if (err) {
				 console.error('Ошибка при загрузке таблицы:', err);
					res.json({ success: false, error: err.message});
			} else if(results.length === 0) {
					res.json({ success: false, error: 'Таблица не найдена'});
			}else {
				 res.json({success: true, table: results[0] });
			}
	});
});

app.get('/get-all-tables', (req, res) => {
	const sql = 'SELECT id, table_name, is_visible FROM custom_tables';
	db.query(sql, (err, results) => {
			if (err) {
					console.error('Ошибка при загрузке таблиц:', err);
					return res.status(500).json({ success: false, error: err.message });
			}
			res.json({ success: true, tables: results });
	});
});

app.post('/delete-table', (req, res) => {
	const { table_name } = req.body;
	const sql = 'DELETE FROM custom_tables WHERE table_name = ?';
	db.query(sql, [table_name], (err, result) => {
			if (err) {
					console.error('Ошибка при удалении таблицы:', err);
					return res.status(500).json({ success: false, error: err.message }); // Return 500 on error
			}
			res.json({ success: true });
	});
});


// Получение видимых таблиц
app.get('/get-visible-tables', (req, res) => {
	const sql = 'SELECT table_data, additional_info FROM custom_tables WHERE is_visible = TRUE'; // Добавлено additional_info
	db.query(sql, (err, results) => {
			if (err) {
					console.error('Ошибка при загрузке таблиц:', err);
					return res.status(500).json({ success: false, error: err.message });
			}
			res.json({ success: true, tables: results });
	});
});

// Обновление видимости таблицы
app.post('/update-table-visibility', (req, res) => {
	const { table_name, is_visible } = req.body;
	const sql = 'UPDATE custom_tables SET is_visible = ? WHERE table_name = ?';
	db.query(sql, [is_visible, table_name], (err, result) => {
			if (err) {
					console.error('Ошибка при обновлении видимости таблицы:', err);
					return res.status(500).json({ success: false, error: err.message });
			}
			res.json({ success: true });
	});
});

app.post('/update-or-save-table', (req, res) => {
	const { table_name, table_table_jsonData, additional_info } = req.body; // Добавили additional_info

	const checkSql = 'SELECT COUNT(*) AS count FROM custom_tables WHERE table_name = ?';
	db.query(checkSql, [table_name], (checkErr, checkResults) => {
			if (checkErr) {
					 console.error('Ошибка при проверке существования таблицы:', checkErr);
					return res.json({ success: false, error: checkErr.message });
			}

		const tableExists = checkResults[0].count > 0;

			if(tableExists) {
					const updateSql = 'UPDATE custom_tables SET table_data = ?, additional_info = ? WHERE table_name = ?'; // Добавили additional_info
					db.query(updateSql, [table_table_jsonData, additional_info, table_name], (updateErr, updateResult) => { // Добавили additional_info
							if (updateErr) {
									 console.error('Ошибка при обновлении таблицы:', updateErr);
									return res.json({ success: false, error: updateErr.message });
							 }
							 res.json({success: true});
					});
			}else {
					const insertSql = 'INSERT INTO custom_tables (table_name, table_data, additional_info) VALUES (?, ?, ?)'; // Добавили additional_info
					db.query(insertSql, [table_name, table_table_jsonData, additional_info], (insertErr, insertResult) => { // Добавили additional_info
								if (insertErr) {
									 console.error('Ошибка при добавлении таблицы:', insertErr);
										 return res.json({ success: false, error: insertErr.message });
								}
								res.json({success: true});
					});
			}
	})
});




// ============= для экспорта данных ===============================

// Функция для получения полей в правильном порядке
async function getOrderedFields() {
	const sql = 'SELECT label FROM form_fields ORDER BY order_index';
	const [rows] = await dbPool.query(sql);
	return rows.map(row => row.label);
}
// Маршруты для экспорта данных
app.get('/export-sql', (req, res) => {
	const sql = 'SELECT * FROM custom_tables';
	db.query(sql, (err, results) => {
			if (err) {
					console.error('Ошибка:', err);
					return res.status(500).send('Ошибка при получении данных');
			} else {
					const showCreateTableSql = `SHOW CREATE TABLE custom_tables`;
					 db.query(showCreateTableSql, (createTableErr, createTableResults) => {
							if (createTableErr) {
									console.error('Ошибка:', createTableErr);
									res.status(500).send('Ошибка при получении данных');
							} else {
									let sqlOutput = createTableResults[0]['Create Table'] + ';\n\n';
									results.forEach(row => {
											 const values = Object.values(row).map(val => {
													if (typeof val === 'string') {
															return `'${val.replace(/'/g, "''")}'`;
													} else if (val === null || val === undefined) {
															return 'NULL';
													}else{
															return `'${String(val).replace(/'/g, "''")}'`;
													}
												}).join(',');
									sqlOutput += `INSERT INTO custom_tables VALUES (${values});\n`;
									});
									 res.send(sqlOutput);
							}
					});
			}
	});
});


app.get('/export-sql-form-submissions', (req, res) => {
	const sql = 'SELECT * FROM form_submissions';
	db.query(sql, (err, results) => {
			if (err) {
					console.error('Ошибка:', err);
				 return res.status(500).send('Ошибка при получении данных');
			} else {
					const showCreateTableSql = `SHOW CREATE TABLE form_submissions`;
					db.query(showCreateTableSql, (createTableErr, createTableResults) => {
						if (createTableErr) {
								console.error('Ошибка:', createTableErr);
							 res.status(500).send('Ошибка при получении данных');
						} else {
							 let sqlOutput = createTableResults[0]['Create Table'] + ';\n\n';
							 results.forEach(row => {
									const values = Object.values(row).map(val => {
									if (typeof val === 'string') {
												return `'${val.replace(/'/g, "''")}'`;
											} else if (val === null || val === undefined) {
												 return 'NULL';
										 } else {
											 return `'${String(val).replace(/'/g, "''")}'`;
										 }
										}).join(',');
									 sqlOutput += `INSERT INTO form_submissions VALUES (${values});\n`;
									});
									res.send(sqlOutput);
						 }
					});
		 }
	});
});

app.get('/export-all-records', async (req, res) => {
	const sql = 'SELECT * FROM form_submissions';
	try {
			const [rows] = await dbPool.query(sql);
			 const orderedFields = await getOrderedFields();

			const processedRows = rows.map(row => {
					let submissionData = row.submission_data;
					if (typeof submissionData === 'string') {
								try{
										submissionData = JSON.parse(submissionData);
									}catch(error){
										 console.error('Ошибка при парсинге JSON:', error)
											submissionData = {};
									}
					 }
					const orderedRow = { id: row.id, ...submissionData, reated_at: row.reated_at };
					const result = {};
					orderedFields.forEach(field => {
						 result[field] = orderedRow[field];
					});
					result.id = orderedRow.id;
					result.reated_at = orderedRow.reated_at;
				 return result;
			});

			const workbook = xlsx.utils.book_new();
			const worksheet = xlsx.utils.json_to_sheet(processedRows);
			xlsx.utils.book_append_sheet(workbook, worksheet, 'form_submissions');
			const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
			res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
			res.setHeader('Content-Disposition', 'attachment; filename=form_submissions.xlsx');
		 res.setHeader('Content-Transfer-Encoding', 'binary');
			 res.send(buffer);
	 } catch (error) {
			console.error('Ошибка:', error);
		 res.status(500).send('Ошибка при получении данных');
	}
});


app.get('/export-selected-records', async (req, res) => {
	const ids = req.query.ids.split(',').map(id => parseInt(id.trim()));
	const sql = `SELECT * FROM form_submissions WHERE id IN (${ids.join(',')})`;
	try {
			const [rows] = await dbPool.query(sql);
			const orderedFields = await getOrderedFields();
		const processedRows = rows.map(row => {
					let submissionData = row.submission_data;
				 if (typeof submissionData === 'string') {
						 try{
								submissionData = JSON.parse(submissionData);
							 }catch(error){
										console.error('Ошибка при парсинге JSON:', error)
										submissionData = {};
							 }
				}
			 const orderedRow = { id: row.id, ...submissionData, reated_at: row.reated_at };
				const result = {};
			 orderedFields.forEach(field => {
					 result[field] = orderedRow[field];
			});
		 result.id = orderedRow.id;
		 result.reated_at = orderedRow.reated_at;
			 return result;
		 });


			const workbook = xlsx.utils.book_new();
			const worksheet = xlsx.utils.json_to_sheet(processedRows);
			xlsx.utils.book_append_sheet(workbook, worksheet, 'form_submissions');
			const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
			res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
			res.setHeader('Content-Disposition', 'attachment; filename=form_submissions_selected.xlsx');
			res.setHeader('Content-Transfer-Encoding', 'binary');
			res.send(buffer);
	} catch (error) {
			console.error('Ошибка:', error);
			res.status(500).send('Ошибка при получении данных');
	}
});



//-----------------------------------
// Инициализация браузера и запуск сервера
initializeBrowser().then(() => {
	app.listen(port, () => {
			console.log(`Сервер запущен на http://localhost:${port}`);
	});
}).catch(err => {
	console.error('Ошибка при инициализации браузера:', err);
});