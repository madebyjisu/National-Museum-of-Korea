
// 요소 가져오기

const filterCheckboxes = document.querySelectorAll(
    '.collection-filter input[type="checkbox"]'
);

const filterTags = document.querySelector('.collection-filter-tags');
const resetBtn = document.querySelector('.collection-reset-btn');

const searchForm = document.querySelector('.collection-search-form');
const searchInput = searchForm.querySelector('input[name="keyword"]');
const searchType = searchForm.querySelector('select[name="searchType"]');

const sortSelect = document.querySelector('.collection-result-header select');
const resultCount = document.querySelector('.collection-result-header strong');

const collectionList = document.querySelector('.collection-list');
const cards = Array.from(document.querySelectorAll('.collection-card'));

let keyword = '';
let searchMode = 'all';


// 검색 결과가 없을 때 표시할 문구

const emptyResult = document.createElement('p');

emptyResult.className = 'collection-empty';
emptyResult.textContent = '검색 조건에 해당하는 소장품이 없습니다.';
emptyResult.hidden = true;

collectionList.after(emptyResult);


// 선택된 필터 태그 표시

function renderSelectedFilters() {

    filterTags.replaceChildren();

    const checkedFilters = Array.from(filterCheckboxes).filter(
        checkbox => checkbox.checked
    );

    if (checkedFilters.length === 0) {
        const emptyText = document.createElement('p');

        emptyText.textContent = '선택된 검색 조건이 없습니다.';

        filterTags.appendChild(emptyText);
        return;
    }

    checkedFilters.forEach(function (checkbox) {

        const tag = document.createElement('button');

        tag.type = 'button';
        tag.className = 'collection-filter-tag';

        tag.setAttribute(
            'aria-label',
            checkbox.value + ' 필터 제거'
        );

        const tagText = document.createElement('span');
        tagText.textContent = checkbox.value;

        const deleteIcon = document.createElement('span');
        deleteIcon.className = 'tag-delete-icon';
        deleteIcon.textContent = '×';
        deleteIcon.setAttribute('aria-hidden', 'true');

        tag.append(tagText, deleteIcon);

        tag.addEventListener('click', function () {
            checkbox.checked = false;

            updatePage();
        });

        filterTags.appendChild(tag);
    });
}


// 검색어 비교용 함수

function normalizeText(text) {
    return text.toLowerCase().replace(/\s+/g, '');
}


// 검색 및 필터링

function renderResults() {

    const selectedFilters = {};

    // 체크된 필터를 카테고리별로 분류

    filterCheckboxes.forEach(function (checkbox) {

        if (!checkbox.checked) return;

        if (!selectedFilters[checkbox.name]) {
            selectedFilters[checkbox.name] = [];
        }

        selectedFilters[checkbox.name].push(checkbox.value);
    });


    // 조건과 일치하는 카드 찾기

    const filteredCards = cards.filter(function (card) {

        const name = card.querySelector('h2').textContent;

        const searchFields = {
            name: name,
            period: card.dataset.period || '',
            material: card.dataset.material || ''
        };

        const allText = [
            name,
            card.dataset.period || '',
            card.dataset.material || '',
            card.dataset.usage || '',
            card.dataset.location || '',
            card.dataset.designation || ''
        ].join(' ');

        const targetText = searchMode === 'all'
            ? allText
            : searchFields[searchMode] || '';

        const matchesKeyword = normalizeText(targetText)
            .includes(normalizeText(keyword));


        // 카테고리별 필터 비교

        const matchesFilters = Object.entries(selectedFilters).every(
            function ([category, values]) {

                const cardValues =
                    (card.dataset[category] || '').split('|');

                return values.some(function (value) {
                    return cardValues.includes(value);
                });

            }
        );

        return matchesKeyword && matchesFilters;
    });


    // 정렬

    if (sortSelect.value === 'oldest') {
        filteredCards.reverse();
    }

    if (sortSelect.value === 'name') {

        filteredCards.sort(function (a, b) {

            const nameA = a.querySelector('h2').textContent;
            const nameB = b.querySelector('h2').textContent;

            return nameA.localeCompare(nameB, 'ko');

        });

    }


    // 기존 카드 숨기기

    cards.forEach(function (card) {
        card.hidden = true;
    });


    // 검색 조건에 맞는 카드 표시

    filteredCards.forEach(function (card) {
        card.hidden = false;
        collectionList.appendChild(card);
    });


    // 검색 결과 개수 변경

    resultCount.textContent = filteredCards.length;

    emptyResult.hidden = filteredCards.length !== 0;
}


// 페이지 상태 업데이트

function updatePage() {
    renderSelectedFilters();
    renderResults();
}


// 체크박스 변경

filterCheckboxes.forEach(function (checkbox) {

    checkbox.addEventListener('change', updatePage);

});


// 검색 버튼 및 Enter 입력

searchForm.addEventListener('submit', function (e) {

    e.preventDefault();

    keyword = searchInput.value.trim();
    searchMode = searchType.value;

    renderResults();
});


// 정렬 변경

sortSelect.addEventListener('change', renderResults);


// 전체 초기화

resetBtn.addEventListener('click', function () {

    filterCheckboxes.forEach(function (checkbox) {
        checkbox.checked = false;
    });

    searchForm.reset();
    sortSelect.value = 'latest';

    keyword = '';
    searchMode = 'all';

    updatePage();
});


// 첫 실행

updatePage();

// 모바일 필터 제어

const mobileFilterBtn = document.querySelector('.collection-mobile-filter-btn');
const mobileFilterPanel = document.querySelector('.collection-filter');
const mobileFilterClose = document.querySelector('.collection-filter-close');
const mobileFilterOverlay = document.querySelector('.collection-filter-overlay');

const mobileFilterMedia = window.matchMedia('(max-width: 767px)');

// 필터 열기

function openMobileFilter() {

    if (!mobileFilterMedia.matches) return;

    mobileFilterPanel.classList.add('is-open');
    mobileFilterOverlay.classList.add('is-open');

    document.body.classList.add('collection-filter-open');

    mobileFilterBtn.setAttribute('aria-expanded', 'true');

    mobileFilterPanel.setAttribute('role', 'dialog');
    mobileFilterPanel.setAttribute('aria-modal', 'true');
    mobileFilterPanel.setAttribute('aria-labelledby', 'collection-filter-title');

    mobileFilterClose.focus();
}

// 필터 닫기

function closeMobileFilter() {

    const wasOpen = mobileFilterPanel.classList.contains('is-open');

    mobileFilterPanel.classList.remove('is-open');
    mobileFilterOverlay.classList.remove('is-open');

    document.body.classList.remove('collection-filter-open');

    mobileFilterBtn.setAttribute('aria-expanded', 'false');

    mobileFilterPanel.removeAttribute('role');
    mobileFilterPanel.removeAttribute('aria-modal');
    mobileFilterPanel.removeAttribute('aria-labelledby');

    if (wasOpen && mobileFilterMedia.matches) {
        mobileFilterBtn.focus();
    }
}

// 버튼 클릭 이벤트

mobileFilterBtn.addEventListener('click', openMobileFilter);

mobileFilterClose.addEventListener('click', closeMobileFilter);

mobileFilterOverlay.addEventListener('click', closeMobileFilter);

// 키보드 제어

document.addEventListener('keydown', function (e) {

    if (!mobileFilterPanel.classList.contains('is-open')) return;

    if (e.key === 'Escape') {
        closeMobileFilter();
    }

    if (e.key === 'Tab') {

        const focusable = [...mobileFilterPanel.querySelectorAll(
            'button:not([disabled]), summary, input:not([disabled])'
        )].filter(el => el.getClientRects().length > 0);

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }
});

// PC / 태블릿 화면으로 변경될 때 필터 상태 초기화

mobileFilterMedia.addEventListener('change', function (e) {

    if (!e.matches) {
        closeMobileFilter();
    }

});