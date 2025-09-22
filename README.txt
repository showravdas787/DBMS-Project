Leading University - Lost & Found (DBMS PROJECT)
Folder: DBMS_PROJECT/lu_lost_and_found

Database name: lu_lost_and_found

Setup (macOS, XAMPP)
1. Install XAMPP for macOS and start Apache & MySQL.
2. Copy the project folder to XAMPP htdocs:
   /Applications/XAMPP/htdocs/DBMS_PROJECT/lu_lost_and_found/frontend
   /Applications/XAMPP/htdocs/DBMS_PROJECT/lu_lost_and_found/backend
3. Create database:
   - Open http://localhost/phpmyadmin
   - Import backend/db.sql
   OR from terminal:
   /Applications/XAMPP/bin/mysql -u root < /Applications/XAMPP/htdocs/DBMS_PROJECT/lu_lost_and_found/backend/db.sql
4. Ensure backend/db_config.php credentials match your MySQL settings.
5. Open the app:
   http://localhost/DBMS_PROJECT/lu_lost_and_found/frontend/index.html
6. Usage notes:
   - Batch selection is limited to 50-66 in the Add Student form.
   - Only added students appear in the Lost/Found forms. Found items must be selected from reported Lost Items.
   - Transactions page supports search and filter by type.
7. Testing & security:
   - This demo uses prepared statements for SQL operations. Validate inputs further for production.
   - Add authentication and HTTPS for production use.
