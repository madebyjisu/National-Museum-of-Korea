// 학술행사 요소 선택

const statusButtons = document.querySelectorAll('.academic-status-filter button');

const searchForm = document.querySelector('.academic-search-form');
const searchInput = searchForm.querySelector('input[name="keyword"]');
const searchType = searchForm.querySelector('select[name="searchType"]');

const sortSelect = document.querySelector('.academic-result-header select');
const resultCount = document.querySelector('.academic-result-header strong');

const academicList = document.querySelector('.academic-list');
const academicItems = [...document.querySelectorAll('.academic-item')];

const pagination = document.querySelector('.academic-pagination');


// 현재 검색 상태

let selectedStatus = 'all';
let searchKeyword = '';
let selectedSearchType = 'all';


// 검색 결과가 없을 때 표시할 요소

const emptyResult = document.createElement('div');

emptyResult.className = 'academic-empty';
emptyResult.textContent = '검색 결과가 없습니다.';
emptyResult.hidden = true;

academicList.after(emptyResult);


// 검색어 정리

function normalizeText(text) {
    return text.toLowerCase().replace(/\s+/g, '');
}


// 학술행사 목록 업데이트

function updateAcademicList() {

    let visibleCount = 0;

    const keyword = normalizeText(searchKeyword);

    academicItems.forEach(function (item) {

        const status = item.dataset.status;

        const title = normalizeText(
            item.querySelector('h2').textContent
        );

        const content = normalizeText(
            item.querySelector('.academic-info p').textContent
        );


        // 행사 상태 확인

        const matchesStatus =
            selectedStatus === 'all' ||
            selectedStatus === status;


        // 검색어 확인

        let matchesKeyword = true;

        if (selectedSearchType === 'title') {

            matchesKeyword = title.includes(keyword);

        } else if (selectedSearchType === 'content') {

            matchesKeyword = content.includes(keyword);

        } else {

            matchesKeyword =
                title.includes(keyword) ||
                content.includes(keyword);

        }


        // 검색 및 상태 조건을 모두 만족하는지 확인

        const isVisible = matchesStatus && matchesKeyword;

        item.hidden = !isVisible;

        if (isVisible) {
            visibleCount++;
        }

    });


    // 날짜 기준 정렬

    const sortedItems = [...academicItems].sort(function (a, b) {

        if (sortSelect.value === 'oldest') {

            return a.dataset.date.localeCompare(b.dataset.date);

        }

        return b.dataset.date.localeCompare(a.dataset.date);

    });

    sortedItems.forEach(function (item) {

        academicList.appendChild(item);

    });


    // 검색 결과 개수 업데이트

    resultCount.textContent = visibleCount;


    // 검색 결과가 없을 때

    emptyResult.hidden = visibleCount !== 0;

    pagination.hidden = visibleCount === 0;

}


// 행사 상태 선택

statusButtons.forEach(function (button) {

    button.addEventListener('click', function () {

        statusButtons.forEach(function (btn) {

            btn.classList.remove('active');

            btn.setAttribute('aria-pressed', 'false');

        });

        button.classList.add('active');

        button.setAttribute('aria-pressed', 'true');

        selectedStatus = button.dataset.status;

        updateAcademicList();

    });

});


// 검색 기능

searchForm.addEventListener('submit', function (e) {

    e.preventDefault();

    searchKeyword = searchInput.value.trim();

    selectedSearchType = searchType.value;

    updateAcademicList();

});


// 검색어를 모두 지웠을 때

searchInput.addEventListener('input', function () {

    if (searchInput.value.trim() === '') {

        searchKeyword = '';

        updateAcademicList();

    }

});


// 정렬 기능

sortSelect.addEventListener('change', function () {

    updateAcademicList();

});


// 최초 실행

updateAcademicList();