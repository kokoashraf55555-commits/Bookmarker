
        class Bookmarker {
            constructor() {
                this.bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];
                this.form = document.getElementById('bookmarkForm');
                this.bookmarksList = document.getElementById('bookmarksList');
                this.errorMessage = document.getElementById('errorMessage');
                this.emptyRow = document.getElementById('emptyRow');
                this.siteNameInput = document.getElementById('siteName');
                this.siteUrlInput = document.getElementById('siteUrl');
                this.siteNameHint = document.getElementById('siteNameHint');
                this.siteUrlHint = document.getElementById('siteUrlHint');
                
                this.init();
            }
            
            init() {
                this.form.addEventListener('submit', (e) => this.handleSubmit(e));
                // Live validation
                this.siteNameInput.addEventListener('input', () => {
                    const { valid, message } = this.validateSiteName(this.siteNameInput.value.trim());
                    this.setFieldValidity(this.siteNameInput, this.siteNameHint, valid, message);
                });
                this.siteUrlInput.addEventListener('input', () => {
                    const { valid, message } = this.validateSiteUrl(this.siteUrlInput.value.trim());
                    this.setFieldValidity(this.siteUrlInput, this.siteUrlHint, valid, message);
                });
                this.displayBookmarks();
            }
            
            handleSubmit(e) {
                e.preventDefault();
                this.hideError();
                
                const siteName = this.siteNameInput.value.trim();
                const siteUrl = this.siteUrlInput.value.trim();
                
                if (!this.validateInput(siteName, siteUrl)) {
                    return;
                }
                
                const bookmark = {
                    id: Date.now(),
                    name: siteName,
                    url: this.normalizeUrl(siteUrl)
                };
                
                this.bookmarks.push(bookmark);
                this.saveBookmarks();
                this.displayBookmarks();
                this.form.reset();
            }
            
            validateInput(name, url) {
                const errors = [];

                const nameCheck = this.validateSiteName(name);
                this.setFieldValidity(this.siteNameInput, this.siteNameHint, nameCheck.valid, nameCheck.message);
                if (!nameCheck.valid) errors.push(nameCheck.message);

                const urlCheck = this.validateSiteUrl(url);
                this.setFieldValidity(this.siteUrlInput, this.siteUrlHint, urlCheck.valid, urlCheck.message);
                if (!urlCheck.valid) errors.push(urlCheck.message);

                // Duplicate checks (case-insensitive)
                const normalizedUrl = this.normalizeUrl(url).toLowerCase();
                const duplicateUrl = this.bookmarks.some(b => this.normalizeUrl(b.url).toLowerCase() === normalizedUrl);
                if (duplicateUrl) errors.push('This URL is already bookmarked');

                const duplicateName = this.bookmarks.some(b => b.name.toLowerCase() === name.toLowerCase());
                if (duplicateName) errors.push('This site name is already used');

                if (errors.length > 0) {
                    this.showError(errors.map(e => `• ${e}`).join('\n'));
                    return false;
                }

                return true;
            }

            validateSiteName(name) {
                if (name.length < 3) {
                    return { valid: false, message: 'Site name must contain at least 3 characters' };
                }
                
                const nameRegex = /^[A-Za-z0-9&\-\s]{3,}$/;
                if (!nameRegex.test(name)) {
                    return { valid: false, message: 'Site name can use letters, numbers, spaces, - and &' };
                }
                return { valid: true, message: 'Looks good' };
            }

            validateSiteUrl(url) {
                if (!url) {
                    return { valid: false, message: 'Site URL is required' };
                }
                
                const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/[\w\-\.~:\/?#\[\]@!$&'()*+,;=%]*)?$/i;
                if (!urlPattern.test(url)) {
                    return { valid: false, message: 'Site URL must be valid, e.g., https://example.com' };
                }
                try {
                    const test = new URL(this.normalizeUrl(url));
                    if (!(test.protocol === 'http:' || test.protocol === 'https:')) {
                        return { valid: false, message: 'Only http and https URLs are allowed' };
                    }
                } catch {
                    return { valid: false, message: 'Site URL must be valid' };
                }
                return { valid: true, message: 'Looks good' };
            }

            setFieldValidity(inputEl, hintEl, isValid, message) {
                if (!inputEl || !hintEl) return;
                if (isValid) {
                    inputEl.classList.remove('invalid');
                    hintEl.classList.remove('error');
                    hintEl.textContent = 'Looks good';
            } else {
                    inputEl.classList.add('invalid');
                    hintEl.classList.add('error');
                    hintEl.textContent = message;
                }
            }
            
            isValidUrl(string) {
                try {
                    const url = new URL(string);
                    return url.protocol === 'http:' || url.protocol === 'https:';
                } catch (_) {
                    return false;
                }
            }
            
            normalizeUrl(url) {
                if (!url.startsWith('http://') && !url.startsWith('https://')) {
                    return 'https://' + url;
                }
                return url;
            }
            
            showError(message) {
                this.errorMessage.textContent = message;
                this.errorMessage.style.display = 'block';
            }
            
            hideError() {
                this.errorMessage.style.display = 'none';
            }
            
            displayBookmarks() {
                this.bookmarksList.innerHTML = '';
                
                if (this.bookmarks.length === 0) {
                    this.emptyRow.style.display = 'table-row';
                    return;
                }
                
                this.emptyRow.style.display = 'none';
                
                this.bookmarks.forEach((bookmark, index) => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${index + 1}</td>
                        <td>${bookmark.name}</td>
                        <td>
                            <button class="visit-btn" onclick="bookmarker.visitBookmark('${bookmark.url}')">
                                Visit
                            </button>
                        </td>
                        <td>
                            <button class="delete-btn" onclick="bookmarker.deleteBookmark(${bookmark.id})">
                                Delete
                            </button>
                        </td>
                    `;
                    this.bookmarksList.appendChild(row);
                });
            }
            
            visitBookmark(url) {
                window.open(url, '_blank');
            }
            
            deleteBookmark(id) {
                if (confirm('Are you sure you want to delete this bookmark?')) {
                    this.bookmarks = this.bookmarks.filter(bookmark => bookmark.id !== id);
                    this.saveBookmarks();
                    this.displayBookmarks();
                }
            }
            
            saveBookmarks() {
                localStorage.setItem('bookmarks', JSON.stringify(this.bookmarks));
            }
        }
        
      
        const bookmarker = new Bookmarker();
    