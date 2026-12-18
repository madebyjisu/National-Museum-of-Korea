// 공지사항 요소 선택

const noticeSearchForm = document.querySelector('.notice-board-search-form');

const noticeSearchInput =
    noticeSearchForm.querySelector('input[name="keyword"]');

const noticeSearchType =
    noticeSearchForm.querySelector('select[name="searchType"]');

const pageSizeSelect =
    document.querySelector('.notice-board-result-header select');

const noticeResultCount =
    document.querySelector('.notice-board-result-header strong');

const noticeItems =
    [...document.querySelectorAll('.notice-board-item')];

const noticeEmpty =
    document.querySelector('.notice-board-empty');

const noticePagination =
    document.querySelector('.notice-board-pagination');

const pageNumbers =
    document.querySelector('.notice-page-numbers');


// 페이지네이션 버튼

const firstBtn = noticePagination.querySelector('.first-btn');
const prevBtn = noticePagination.querySelector('.prev-btn');
const nextBtn = noticePagination.querySelector('.next-btn');
const lastBtn = noticePagination.querySelector('.last-btn');


// 현재 검색 상태

let currentPage = 1;
let pageSize = Number(pageSizeSelect.value);
let totalPages = 1;

let searchKeyword = '';
let selectedSearchType = 'all';


// 검색어 정리

function normalizeText(text) {

    return text.toLowerCase().replace(/\s+/g, '');

}


// 날짜 검색어 정리

function normalizeDate(text) {

    return text.replace(/[\s./-]+/g, '');

}


// 검색 결과 필터링

function getFilteredNotices() {

    const keyword = normalizeText(searchKeyword);

    return noticeItems.filter(function (item) {

        const title = normalizeText(
            item.querySelector('.notice-item-title').textContent
        );

        const date = normalizeDate(
            item.querySelector('.notice-item-date').textContent
        );

        const dateKeyword = normalizeDate(searchKeyword);


        // 제목 검색

        if (selectedSearchType === 'title') {

            return title.includes(keyword);

        }


        // 등록일 검색

        if (selectedSearchType === 'date') {

            return date.includes(dateKeyword);

        }


        // 전체 검색

        return title.includes(keyword) ||
            (dateKeyword !== '' && date.includes(dateKeyword));

    });

}


// 공지사항 목록 업데이트

function updateNoticeList() {

    const filteredItems = getFilteredNotices();

    totalPages = Math.max(
        1,
        Math.ceil(filteredItems.length / pageSize)
    );


    // 현재 페이지가 전체 페이지 수를 초과하지 않도록 처리

    currentPage = Math.min(currentPage, totalPages);


    // 현재 페이지에 표시할 게시물 범위

    const startIndex = (currentPage - 1) * pageSize;

    const endIndex = startIndex + pageSize;

    const visibleItems = filteredItems.slice(
        startIndex,
        endIndex
    );


    // 전체 게시물 숨기기

    noticeItems.forEach(function (item) {

        item.hidden = true;

    });


    // 현재 페이지 게시물 표시

    visibleItems.forEach(function (item) {

        item.hidden = false;

    });


    // 검색 결과 개수

    noticeResultCount.textContent = filteredItems.length;


    // 검색 결과가 없을 때

    noticeEmpty.hidden = filteredItems.length !== 0;

    noticePagination.hidden = filteredItems.length === 0;


    // 페이지네이션 업데이트

    updatePagination();

}


// 페이지네이션 업데이트

function updatePagination() {

    pageNumbers.innerHTML = '';


    // 페이지 번호 버튼 생성

    for (let i = 1; i <= totalPages; i++) {

        const button = document.createElement('button');

        button.type = 'button';

        button.textContent = i;

        button.setAttribute('aria-label', `${i}페이지`);


        // 현재 페이지 활성화

        if (i === currentPage) {

            button.classList.add('active');

            button.setAttribute('aria-current', 'page');

        }


        // 페이지 번호 클릭

        button.addEventListener('click', function () {

            currentPage = i;

            updateNoticeList();

        });

        pageNumbers.appendChild(button);

    }


    // 첫 페이지 / 이전 페이지 버튼

    firstBtn.disabled = currentPage === 1;

    prevBtn.disabled = currentPage === 1;


    // 다음 페이지 / 마지막 페이지 버튼

    nextBtn.disabled = currentPage === totalPages;

    lastBtn.disabled = currentPage === totalPages;

}


// 첫 페이지 이동

firstBtn.addEventListener('click', function () {

    currentPage = 1;

    updateNoticeList();

});


// 이전 페이지 이동

prevBtn.addEventListener('click', function () {

    if (currentPage > 1) {

        currentPage--;

        updateNoticeList();

    }

});


// 다음 페이지 이동

nextBtn.addEventListener('click', function () {

    if (currentPage < totalPages) {

        currentPage++;

        updateNoticeList();

    }

});


// 마지막 페이지 이동

lastBtn.addEventListener('click', function () {

    currentPage = totalPages;

    updateNoticeList();

});


// 검색 기능

noticeSearchForm.addEventListener('submit', function (e) {

    e.preventDefault();

    searchKeyword = noticeSearchInput.value.trim();

    selectedSearchType = noticeSearchType.value;

    currentPage = 1;

    updateNoticeList();

});


// 검색어를 지웠을 때

noticeSearchInput.addEventListener('input', function () {

    if (noticeSearchInput.value.trim() === '') {

        searchKeyword = '';

        currentPage = 1;

        updateNoticeList();

    }

});


// 게시물 표시 개수 변경

pageSizeSelect.addEventListener('change', function () {

    pageSize = Number(pageSizeSelect.value);

    currentPage = 1;

    updateNoticeList();

});


// 최초 실행

updateNoticeList();