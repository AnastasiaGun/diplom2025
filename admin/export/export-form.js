document.addEventListener('DOMContentLoaded', () => {
	const exportSqlBtn = document.getElementById('exportSqlBtn');
	const exportSqlFormSubmissionsBtn = document.getElementById('exportSqlFormSubmissionsBtn');
	const exportAllRecordsBtn = document.getElementById('exportAllRecordsBtn');
	const selectedIdsInput = document.getElementById('selectedIdsInput');
	const exportSelectedRecordsBtn = document.getElementById('exportSelectedRecordsBtn');

	exportSqlBtn.addEventListener('click', () => {
			fetch('/export-sql')
					.then(response => response.text())
					.then(sql => {
							const blob = new Blob([sql], { type: 'text/plain;charset=utf-8' });
							const url = URL.createObjectURL(blob);
							const a = document.createElement('a');
							a.href = url;
							a.download = 'custom_tables.sql';
							a.click();
							URL.revokeObjectURL(url);
					})
					.catch(error => console.error('Ошибка:', error));
	});


	exportSqlFormSubmissionsBtn.addEventListener('click', () => {
			 fetch('/export-sql-form-submissions')
					 .then(response => response.text())
					.then(sql => {
							 const blob = new Blob([sql], { type: 'text/plain;charset=utf-8' });
							const url = URL.createObjectURL(blob);
							const a = document.createElement('a');
							a.href = url;
						 a.download = 'form_submissions.sql';
						 a.click();
						 URL.revokeObjectURL(url);
					 })
				 .catch(error => console.error('Ошибка:', error));
	});


	exportAllRecordsBtn.addEventListener('click', () => {
			fetch('/export-all-records')
					.then(response => response.blob())
					.then(blob => {
							const url = URL.createObjectURL(blob);
							const a = document.createElement('a');
							a.href = url;
							a.download = 'form_submissions.xlsx';
							a.click();
							URL.revokeObjectURL(url);
					})
					.catch(error => console.error('Ошибка:', error));
	});

	exportSelectedRecordsBtn.addEventListener('click', () => {
			const selectedIds = selectedIdsInput.value.trim();
			if (!selectedIds) {
					alert('Введите ID');
					return;
			}
			fetch(`/export-selected-records?ids=${selectedIds}`)
					.then(response => response.blob())
					.then(blob => {
							const url = URL.createObjectURL(blob);
							const a = document.createElement('a');
							a.href = url;
							a.download = 'form_submissions_selected.xlsx';
							a.click();
							URL.revokeObjectURL(url);
					})
					.catch(error => console.error('Ошибка:', error));
	});
});