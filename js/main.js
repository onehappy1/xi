(() => {
  'use strict';

  /* ---------- 1. Header Scroll State & Scroll-Spy ---------- */
  const header = document.getElementById('header');
  const navLinks = [...document.querySelectorAll('.nav-item')];
  const sectionIds = ['price', 'location', 'about', 'plan'];
  const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

  function updateNav() {
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    header.classList.toggle('is-scrolled', scrollY > 24);

    const offset = header.getBoundingClientRect().height + 64;
    let activeId = '';
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= offset) {
        activeId = sec.id;
      }
    }
    navLinks.forEach(link => {
      if (link.dataset.section === activeId) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('resize', updateNav);
  updateNav();

  /* ---------- 2. Hero Subtle Image Crossfade ---------- */
  const heroSlides = [...document.querySelectorAll('.hero-slide')];
  if (heroSlides.length > 1) {
    let idx = 0;
    setInterval(() => {
      heroSlides[idx].classList.remove('is-active');
      idx = (idx + 1) % heroSlides.length;
      heroSlides[idx].classList.add('is-active');
    }, 6000);
  }

  /* ---------- 3. Price Formatting & Tier Summary ---------- */
  const units = Array.isArray(window.XI_UNITS) ? window.XI_UNITS : [];

  function formatEok(won) {
    const man = Math.round(won / 10000);
    const eok = Math.floor(man / 10000);
    const rem = man % 10000;
    if (eok === 0) return `${rem.toLocaleString('ko-KR')}만원`;
    if (rem === 0) return `${eok}억원`;
    return `${eok}억 ${rem.toLocaleString('ko-KR')}만원`;
  }

  const TIER_DATA = {
    small: {
      badge: '33% 파격 할인',
      count: '잔여 60개 호실 (2~12층)',
      title: '전용 18~19평형 (소형 오피스)',
      origRange: '원 분양가 7억 9,130만 ~ 8억 7,290만원',
      saleRange: '5억 3,020만 ~ 5억 8,490만원',
      pyText: '평당 <strong>1,365~1,425만원</strong> (VAT별도 · 1,300만원대)',
      saveText: '원 분양가 대비 약 2억 6,110만 ~ 2억 8,800만원 절감',
      specs: [
        ['전용면적', '62.28㎡ ~ 65.80㎡ (18.84 ~ 19.90평)'],
        ['계약면적', '124.87㎡ ~ 131.93㎡ (37.77 ~ 39.91평)'],
        ['추천 업종', 'IT·스타트업·세무/노무·디자인·1~10인 소형 사옥'],
        ['대표 호실', 'F 202호 (5억 3,020만) · F 406호 (5억 3,020만) · F 906호 (5억 4,270만)']
      ]
    },
    medium: {
      badge: '33% 파격 할인',
      count: '잔여 14개 호실 (2~11층)',
      title: '전용 27~28평형 (중형 코너·확장형)',
      origRange: '원 분양가 10억 7,660만 ~ 12억 3,430만원',
      saleRange: '7억 2,140만 ~ 8억 2,700만원',
      pyText: '평당 <strong>1,284~1,428만원</strong> (VAT별도 · 최저 1,280만원대)',
      saveText: '원 분양가 대비 약 3억 5,520만 ~ 4억 730만원 절감',
      specs: [
        ['전용면적', '90.04㎡ ~ 92.82㎡ (27.24 ~ 28.08평)'],
        ['계약면적', '180.53㎡ ~ 186.10㎡ (54.61 ~ 56.29평)'],
        ['추천 업종', '15~25인 중소기업 사옥 · 연구개발(R&D) · 법인 사무실'],
        ['대표 호실', 'F 208호 (7억 2,140만) · F 614호 (7억 2,740만) · F 913호 (8억 1,660만)']
      ]
    },
    large: {
      badge: '33% 파격 할인',
      count: '잔여 9개 호실 (4~11층)',
      title: '전용 31~33평형 (중대형 메인 라인)',
      origRange: '원 분양가 13억 4,080만 ~ 14억 170만원',
      saleRange: '8억 9,840만 ~ 9억 3,920만원',
      pyText: '평당 <strong>1,325~1,428만원</strong> (VAT별도 · 1,300만원대)',
      saveText: '원 분양가 대비 약 4억 4,240만 ~ 4억 6,250만원 절감',
      specs: [
        ['전용면적', '102.71㎡ ~ 109.52㎡ (31.07 ~ 33.13평)'],
        ['계약면적', '205.93㎡ ~ 219.58㎡ (62.29 ~ 66.42평)'],
        ['추천 업종', '20~35인 기업 본사 · 양면 채광 코너 사옥 · 쇼룸 겸 오피스'],
        ['대표 호실', 'F 403호 (9억 490만) · F 604호 (8억 9,840만) · F 1001호 (9억 870만)']
      ]
    },
    xlarge: {
      badge: '33% 파격 할인',
      count: '잔여 11개 호실 (4~9층)',
      title: '전용 37~38평형 (대형·묶음 확장 가능)',
      origRange: '원 분양가 15억 3,580만 ~ 16억 1,760만원',
      saleRange: '10억 2,900만 ~ 10억 8,380만원',
      pyText: '평당 <strong>1,324~1,356만원</strong> (VAT별도 · 전 호실 1,300만원대)',
      saveText: '원 분양가 대비 최대 5억 3,380만원 파격 절감',
      specs: [
        ['전용면적', '124.55㎡ ~ 128.07㎡ (37.68 ~ 38.74평)'],
        ['계약면적', '249.72㎡ ~ 256.77㎡ (75.54 ~ 77.67평)'],
        ['특화 장점', '연접 호실 묶음 매입 시 100평~200평대 대형 단독 사옥 구성 가능'],
        ['대표 호실', 'F 418호 (10억 2,900만) · F 617호 (10억 3,730만) · F 919호 (10억 8,380만)']
      ]
    },
    etc: {
      badge: '최대 20% 할인',
      count: '상가 2개 · 지하창고 4개 호실',
      title: '근린생활시설(상가) · 지하 분양창고',
      origRange: '상가 2F 원가 4억 6,030만 / 지하창고 원가 1억 500만~',
      saleRange: '창고 9,450만~ · 2F 상가 3억 6,830만원',
      pyText: '2F 상가 <strong>평당 1,352만원</strong> · 창고 <strong>평당 693만원대</strong> (VAT별도)',
      saveText: '2층 상가 20% 할인(9,200만원 절감) · 지하창고 10% 할인',
      specs: [
        ['2층 상가 C 233', '전용 15.76평 / 계약 26.48평 · 20% 할인 3억 6,830만원'],
        ['1층 상가 C 114', '전용 18.84평 / 계약 31.64평 · 층고 5.9m 대로변 10억 4,290만원'],
        ['지하창고 SB', '전용 9.12~17.75평 · 10% 할인 9,450만 ~ 1억 8,400만원'],
        ['활용도', '입주기업 물류·자재 보관창고, 카페·식당·병의원·편의시설']
      ]
    }
  };

  const tierDetailEl = document.getElementById('tier-detail');
  const tierButtons = [...document.querySelectorAll('[data-tier]')];

  function renderTier(key) {
    const d = TIER_DATA[key];
    if (!d || !tierDetailEl) return;
    const rowsHtml = d.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    tierDetailEl.innerHTML = `
      <div class="tier-summary">
        <div class="tier-badge-row">
          <span class="badge-discount">${d.badge}</span>
          <span class="badge-count">${d.count}</span>
        </div>
        <h4>${d.title}</h4>
        <p class="tier-orig">${d.origRange}</p>
        <p class="tier-sale">${d.saleRange}</p>
        <p class="tier-py">${d.pyText}</p>
        <p class="tier-save">${d.saveText}</p>
      </div>
      <div class="tier-specs">
        <dl class="spec-list">${rowsHtml}</dl>
      </div>
    `;
  }

  tierButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tierButtons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderTier(btn.dataset.tier);
    });
  });
  renderTier('small');

  /* ---------- 4. Full 100-Unit Filterable List ---------- */
  const unitListEl = document.getElementById('unit-list');
  const filterChips = [...document.querySelectorAll('[data-filter]')];

  function filterUnits(mode) {
    return units.filter(item => {
      if (mode === 'all') return true;
      if (mode === 'etc') return item.c !== 'office';
      if (item.c !== 'office') return false;
      const fl = parseInt(item.f, 10);
      if (mode === 'low') return fl >= 2 && fl <= 5;
      if (mode === 'mid') return fl >= 6 && fl <= 8;
      if (mode === 'high') return fl >= 9 && fl <= 12;
      return true;
    });
  }

  function renderUnitList(mode) {
    if (!unitListEl) return;
    const list = filterUnits(mode);
    unitListEl.innerHTML = list.map(item => {
      const hasDiscount = item.op > item.dp;
      const tagClass = hasDiscount ? 'unit-tag' : 'unit-tag is-normal';
      const origSpan = hasDiscount ? `<span class="unit-orig">${formatEok(item.op)}</span>` : '';
      return `
        <article class="unit-row">
          <div class="unit-row-top">
            <span class="unit-code">${item.u}</span>
            <span class="${tagClass}">${item.n || '분양'}</span>
          </div>
          <div class="unit-areas">전용 ${item.ep.toFixed(2)}평 (${item.em.toFixed(2)}㎡) · 계약 ${item.cp.toFixed(2)}평</div>
          <div class="unit-prices">
            <div>${origSpan}<span class="unit-disc">${formatEok(item.dp)}</span></div>
            <span class="unit-py">평당 ${item.ps.toLocaleString('ko-KR')}만</span>
          </div>
        </article>
      `;
    }).join('');
  }

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.toggle('is-active', c === chip));
      renderUnitList(chip.dataset.filter);
    });
  });
  renderUnitList('all');

  /* ---------- 5. Location Topic Tabs ---------- */
  const TOPIC_DATA = {
    traffic: {
      img1: 'assets/wide-aerial.jpg',
      alt1: '영등포자이타워 광역 조감도',
      img2: 'assets/hero-perspective.jpg',
      alt2: '영등포자이타워 메인 투시도',
      title: '5호선 양평역 도보 3분,<br>서울 서남권 사통팔달 교통망',
      desc: '지하철 5호선 양평역 초역세권과 2·5호선 영등포구청역, 2·9호선 당산역을 모두 누리는 멀티 역세권 입지입니다. 영등포로 대로변 양방향 진입으로 차량 진출입이 매우 편리합니다.',
      rows: [
        ['지하철', '5호선 양평역 도보 3분 · 영등포구청역·당산역 인접'],
        ['서부간선도로', '양평교(성산방면) 2.8km · 차량 약 5분'],
        ['올림픽대로', '성산대교 분기점 3.7km · 차량 약 6분'],
        ['강변북로·경인고속', '양화대교 7분 · 신월IC 8분 · 김포공항·서울역 직통']
      ]
    },
    business: {
      img1: 'assets/retail-a.jpg',
      alt1: '영등포자이타워 스트리트 상권 투시도',
      img2: 'assets/garden-3f.jpg',
      alt2: '영등포자이타워 3층 옥상조경',
      title: '중소·대기업과 공공기관 밀집,<br>검증된 영등포 비즈니스 수요',
      desc: '여의도(YBD)·G밸리·마곡·상암DMC를 잇는 업무 중심지이자 서울 자치구 중 입주 가능 업체 수 상위 4위(9,057개)의 풍부한 수요를 보유하고 있습니다.',
      rows: [
        ['기업 클러스터', '인근 지식산업센터 15개소 · GS홈쇼핑·KT&G 인접'],
        ['행정·공공기관', '영등포구청 · 영등포세무서 · 서울남부고용노동지청'],
        ['생활·편의시설', '코스트코 · 롯데마트 · 양평유수지 생태공원 도보권'],
        ['안정적 수요', '영등포 권역 지식산업센터 입주율 95~98% · 공실률 약 4.0%']
      ]
    },
    vision: {
      img1: 'assets/hero-aerial.jpg',
      alt1: '영등포자이타워 전경 조감도',
      img2: 'assets/wide-aerial.jpg',
      alt2: '영등포·여의도 광역권 전경',
      title: 'GTX-B·신안산선·서울 3대 도심,<br>미래가치를 키우는 대형 개발호재',
      desc: '서울 3대 도심(영등포·여의도) 특화 개발과 서부간선도로 지하화, GTX-B·신안산선 광역철도망 확충으로 수도권 전역과의 비즈니스 연계성이 더욱 강화됩니다.',
      rows: [
        ['광역철도망', '여의도 환승 GTX-B(송도~마석) · 신안산선(안산~여의도)'],
        ['도로 지하화', '서부간선도로 지하화·친환경 공간 조성, 경인고속도로 연장'],
        ['문화·도심재생', '제2세종문화회관(문래동, 2,300석) · 영등포 도심 정비'],
        ['여의도 시너지', '여의도 국제금융허브 클러스터 확장 수혜 입지']
      ]
    }
  };

  const locationDeck = document.getElementById('location-deck');
  const topicTabs = [...document.querySelectorAll('[data-topic]')];

  function renderTopic(key) {
    const d = TOPIC_DATA[key];
    if (!d || !locationDeck) return;
    const rowsHtml = d.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    locationDeck.innerHTML = `
      <div class="story-media">
        <figure class="montage-main"><img src="${d.img1}" alt="${d.alt1}" loading="lazy"></figure>
        <figure class="montage-sub"><img src="${d.img2}" alt="${d.alt2}" loading="lazy"></figure>
      </div>
      <div class="story-copy">
        <h3>${d.title}</h3>
        <p>${d.desc}</p>
        <dl class="spec-list">${rowsHtml}</dl>
      </div>
    `;
  }

  topicTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      topicTabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderTopic(tab.dataset.topic);
    });
  });

  /* ---------- 6. Complex Guide Tabs ---------- */
  const GUIDE_DATA = {
    site: {
      title: '쾌적한 옥상정원과<br>입주자 전용 커뮤니티 공간',
      desc: '3층 데크형 옥상조경과 연계된 공용 회의실·휴게실, 지붕층 옥상정원을 갖춰 업무 중 여유로운 휴식과 미팅이 가능합니다.',
      rows: [
        ['3층 커뮤니티', '입주자 공용 회의실 · 휴게실 · 옥상조경 데크'],
        ['지붕층 휴게', '도심 조망 옥상정원 및 친환경 태양광 설비'],
        ['주차 관제', '차량번호 인식 · 전층 차량유도등 · 층별 만차 표시']
      ],
      pics: [
        ['assets/siteplan.jpg', '영등포자이타워 단지 배치도', '단지 배치도 · 사면 도로 개방형 동선'],
        ['assets/garden-3f.jpg', '3층 옥상조경 데크', '3층 옥상조경 데크 및 휴게라운지']
      ]
    },
    spec: {
      title: '최대 5.9m 높은 층고와<br>6.0kN/㎡ 고하중 특화 설계',
      desc: '철근콘크리트 1 WAY-DEEP DECK 구조와 3톤 인화물 엘리베이터, 넉넉한 전력·환기 설비로 제조·R&D·오피스 모두 쾌적합니다.',
      rows: [
        ['층고 / 천정고', '1F 5.9m · 2F 4.9m · 3F 4.1m · 기준층 3.9m (천정고 2.7~3.9m)'],
        ['바닥 하중', '지식산업센터 전층 6.0 kN/㎡ (약 612kgf/㎡)'],
        ['물류·출입문', '양개 철제문 2.2×2.4m · 3톤 인화물 E/V · 램프높이 3.0m'],
        ['전력·냉난방', '전용 ㎡당 200VA · EHP 개별냉난방 · 로이복층유리']
      ],
      pics: [
        ['assets/hero-perspective.jpg', '영등포자이타워 외관 투시도', '지정석재 외장 · THK24 로이복층유리 단열 설계']
      ]
    },
    retail: {
      title: '대로변 개방형 스트리트 상권,<br>근린생활시설 1·2층',
      desc: '건물 상주 인원과 인근 15개 지식산업센터·주거 배후수요를 흡수하는 1·2층 대로변 상가입니다. 2층 상가는 20% 특별 할인이 적용됩니다.',
      rows: [
        ['1층 상가', '층고 5.9m (천정고 3.9m) · 대로변 높은 가시성'],
        ['2층 상가', '층고 4.9m (천정고 3.0m) · C 233호 20% 할인 (3.68억)'],
        ['설비 지원', '주방 공동 배기덕트(통합 탈취유니트) · 도시가스·수도 인입']
      ],
      pics: [
        ['assets/retail-a.jpg', '근린생활시설 투시도 A', '1·2층 코너 개방형 스트리트 상가'],
        ['assets/retail-b.jpg', '근린생활시설 투시도 B', '야간 경관조명 및 보행 친화 상가 동선']
      ]
    }
  };

  const guideEl = document.getElementById('guide-content');
  const choiceTabs = [...document.querySelectorAll('[data-guide]')];

  function renderGuide(key) {
    const d = GUIDE_DATA[key];
    if (!d || !guideEl) return;
    const rowsHtml = d.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    const picsHtml = d.pics.map(([src, alt, cap]) => `
      <figure class="spread-picture">
        <img src="${src}" alt="${alt}" loading="lazy">
        <figcaption>${cap}</figcaption>
      </figure>
    `).join('');
    const singleClass = d.pics.length === 1 ? ' is-single' : '';
    guideEl.innerHTML = `
      <div class="spread-copy">
        <h3>${d.title}</h3>
        <p>${d.desc}</p>
        <dl class="spec-list">${rowsHtml}</dl>
      </div>
      <div class="guide-visuals${singleClass}">${picsHtml}</div>
    `;
  }

  choiceTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      choiceTabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderGuide(tab.dataset.guide);
    });
  });

  /* ---------- 7. Floor Plan Selector & Inline Zoom (No Popup!) ---------- */
  const FLOOR_DATA = {
    '4-12f': {
      img: 'assets/plan-4-12f.jpg',
      caption: '지상 4~12층 기준층 평면도 (1~19호 라인)',
      title: '지상 4~12층 · 기준층 지식산업센터',
      desc: '전용 18.84평 소형부터 38.74평 대형까지 19개 호실로 구성된 메인 오피스층입니다. 전 호실 33% 할인 적용.',
      rows: [
        ['층고 / 천정고', '층고 3.9m / 천정고 2.7m'],
        ['전용 면적대', '18.84평 · 19.90평 · 27.24~28.08평 · 31.07~38.74평'],
        ['할인 분양가', '<strong>33% 할인</strong> · 5억 3,020만 ~ 10억 8,380만원'],
        ['특화 포인트', '연접 호실 묶음 매입 가능 · 호실별 발코니 서비스 면적']
      ]
    },
    '3f': {
      img: 'assets/plan-3f.jpg',
      caption: '지상 3층 평면도 (지식산업센터 + 회의실·휴게실·옥상조경)',
      title: '지상 3층 · 지식산업센터 & 커뮤니티',
      desc: '입주자 전용 회의실, 휴게실, 옥상조경 데크가 동일 층에 배치되어 쾌적한 업무 환경을 누릴 수 있습니다.',
      rows: [
        ['층고 / 천정고', '층고 4.1m / 천정고 2.7m'],
        ['호실 구성', '지식산업센터 15개 호실 (전용 18.84 ~ 28.08평)'],
        ['할인 분양가', '<strong>33% 할인</strong> · 5억 3,540만 ~ 7억 2,890만원'],
        ['공용 시설', '공용 회의실 · 휴게라운지 · 야외 옥상정원 데크']
      ]
    },
    '2f': {
      img: 'assets/plan-2f.jpg',
      caption: '지상 2층 평면도 (지식산업센터 14실 + 근린생활시설)',
      title: '지상 2층 · 지식산업센터 & 근린생활시설',
      desc: '4.9m의 높은 층고로 개방감이 뛰어난 2층 지식산업센터와 20% 할인 근린생활시설이 함께 배치됩니다.',
      rows: [
        ['층고 / 천정고', '층고 4.9m / 천정고 3.0m (우수한 개방감)'],
        ['지식산업센터', '14개 호실 (전용 18.84~28.08평) · <strong>33% 할인</strong> (5.30억~)'],
        ['근린생활시설', 'C 233호 (전용 15.76평) · <strong>20% 할인</strong> 3억 6,830만원'],
        ['접근성', '에스컬레이터·계단 및 엘리베이터 8대 빠른 동선']
      ]
    },
    '1f': {
      img: 'assets/plan-1f.jpg',
      caption: '지상 1층 평면도 (근린생활시설 스트리트 상가)',
      title: '지상 1층 · 대로변 근린생활시설',
      desc: '5.9m의 압도적인 층고와 사면 개방형 보행 동선을 갖춘 1층 근린생활시설입니다.',
      rows: [
        ['층고 / 천정고', '층고 5.9m / 천정고 3.9m'],
        ['점포 구성', '총 24개 호실 (전용 11.09 ~ 26.85평)'],
        ['추천 업종', '카페·베이커리·편의점·음식점·은행·부동산·쇼룸'],
        ['설비 지원', '주방 통합 탈취유니트 배기덕트 · 도시가스·급배수']
      ]
    },
    'b1': {
      img: 'assets/plan-b1.jpg',
      caption: '지하 1층 평면도 (주차장 · 분양창고)',
      title: '지하 1층 · 광폭 주차장 & 창고',
      desc: '램프 통과높이 3.0m, 차로폭 6.3~6.6m의 넉넉한 지하 주차장과 인화물 E/V 직결 물류 동선을 갖췄습니다.',
      rows: [
        ['층고 / 천정고', '층고 4.2m (주차장 5.4m) / 통과높이 2.7~3.0m'],
        ['램프 규격', 'B1F → 1F 통과높이 3,000mm · 램프폭 6,900mm'],
        ['주차 편의', '법정대비 177% 총 271대 · 차량유도등·만차 표시'],
        ['화물 동선', '3,000kg 인화물용 엘리베이터 B2~12F 전층 직결']
      ]
    },
    'b2': {
      img: 'assets/plan-b2.jpg',
      caption: '지하 2층 평면도 (주차장 · 지하 분양창고 10% 할인)',
      title: '지하 2층 · 주차장 & 지하 분양창고',
      desc: '입주 기업의 재고·자재·문서 보관에 최적화된 전용 창고 호실이 10% 특별 할인으로 공급됩니다.',
      rows: [
        ['층고 / 천정고', '층고 3.6m / 천정고 2.4m (강제 급배기 환기)'],
        ['잔여 창고', 'SB 203 · 204 · 207 · 208 (전용 9.12 ~ 17.75평)'],
        ['할인 분양가', '<strong>10% 할인</strong> · 9,450만 ~ 1억 8,400만원 (평당 693만원대)'],
        ['전기·보안', '호실별 원격검침 전력(3~4kVA) · 방재실 비상벨 연동']
      ]
    }
  };

  const planImg = document.getElementById('plan-image');
  const planCaption = document.getElementById('plan-caption');
  const planFrame = document.getElementById('plan-frame');
  const planZoomBtn = document.getElementById('plan-zoom-btn');
  const floorInfoEl = document.getElementById('floor-info');
  const floorButtons = [...document.querySelectorAll('[data-floor]')];

  function renderFloor(key) {
    const d = FLOOR_DATA[key];
    if (!d) return;
    planImg.src = d.img;
    planImg.alt = `영등포자이타워 ${d.caption}`;
    planCaption.textContent = d.caption;
    // Reset inline zoom on floor switch
    planFrame.classList.remove('is-zoomed');
    planZoomBtn.setAttribute('aria-pressed', 'false');
    planZoomBtn.textContent = '도면 크게 보기';

    const rowsHtml = d.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    floorInfoEl.innerHTML = `
      <h4 class="floor-title">${d.title}</h4>
      <p class="floor-desc">${d.desc}</p>
      <dl class="spec-list">${rowsHtml}</dl>
    `;
  }

  floorButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      floorButtons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderFloor(btn.dataset.floor);
    });
  });

  if (planZoomBtn) {
    planZoomBtn.addEventListener('click', () => {
      const zoomed = planFrame.classList.toggle('is-zoomed');
      planZoomBtn.setAttribute('aria-pressed', String(zoomed));
      planZoomBtn.textContent = zoomed ? '원래 크기로' : '도면 크게 보기';
    });
  }

  renderFloor('4-12f');

  /* ---------- 8. Reservation Form (Web3Forms client delivery) ---------- */
  const form = document.getElementById('visit-form');
  const submitBtn = document.getElementById('submit-btn');
  const statusEl = document.getElementById('form-status');
  const dateInput = document.getElementById('f-date');
  if (dateInput) {
    const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    dateInput.min=['year','month','day'].map(t=>parts.find(p=>p.type===t).value).join('-');
  }
  if(form && submitBtn && statusEl) {
    const fields=document.getElementById('inquiry-fields');
    const phoneButton=document.getElementById('phone-inquiry-btn');
    const intro=document.getElementById('form-intro');
    const captcha=document.getElementById('inquiry-captcha');
    const name=document.getElementById('f-name');
    const phone=document.getElementById('f-phone');
    const endpoint=location.hostname.endsWith('.chatgpt.site')?'https://xi-gold.vercel.app/api/inquiry':'/api/inquiry';
    let busy=false, accessKey='', widgetId=null;
    function status(message,error=false){statusEl.textContent=message;statusEl.classList.toggle('is-error',error);}
    function setReady(active){
      fields.disabled=!active;submitBtn.disabled=!active;
      submitBtn.hidden=!active;submitBtn.style.display=active?'':'none';
      phoneButton.hidden=active;phoneButton.style.display=active?'none':'';
      captcha.hidden=!active;
      intro.textContent=active?'성함과 연락처를 남겨주시면 담당자가 확인 후 연락드리겠습니다.':'온라인 접수는 이메일 연결 준비 중입니다. 전화로 바로 상담하실 수 있습니다.';
    }
    async function activate(){
      try{
        const r=await fetch(endpoint,{headers:{Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(8000)});
        const d=await r.json();
        if(!r.ok||d.ready!==true||typeof d.accessKey!=='string'||!d.accessKey)return;
        accessKey=d.accessKey;
        captcha.hidden=false;
        const script=document.createElement('script');
        window.xiInquiryCaptchaLoad=()=>{
          try {
            widgetId=window.hcaptcha.render(captcha,{
              sitekey:'50b2fe65-b00b-4b9e-ad62-3ba471098be2',
              'error-callback':()=>status('보안 인증을 다시 시도하거나 전화로 문의해 주세요.',true)
            });
            setReady(true);
          } catch (_) {
            accessKey='';setReady(false);status('보안 인증을 불러오지 못했습니다. 전화로 문의해 주세요.',true);
          }
        };
        script.src='https://js.hcaptcha.com/1/api.js?onload=xiInquiryCaptchaLoad&render=explicit&hl=ko&recaptchacompat=off';
        script.async=true;script.defer=true;
        script.onerror=()=>{accessKey='';setReady(false);status('보안 인증을 불러오지 못했습니다. 전화로 문의해 주세요.',true);};
        document.body.appendChild(script);
      }catch(_){accessKey='';setReady(false);}
    }
    setReady(false);
    activate();
    name.addEventListener('input',()=>name.setCustomValidity(''));
    phone.addEventListener('input',()=>phone.setCustomValidity(''));
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if(busy||!accessKey||fields.disabled)return;
      name.setCustomValidity(name.value.trim()?'':'성함 또는 업체명을 입력해 주세요.');
      const digits=phone.value.replace(/[^0-9]/g,'');
      phone.setCustomValidity(/^[0-9+() -]+$/.test(phone.value)&&digits.length>=8&&digits.length<=12?'':'연락처를 정확히 입력해 주세요.');
      if(!form.reportValidity())return;
      const f=new FormData(form);
      const challenge=widgetId!==null&&window.hcaptcha?window.hcaptcha.getResponse(widgetId):'';
      if(!challenge){status('스팸 방지 보안 인증을 완료해 주세요.',true);return;}
      if(f.get('botcheck')){status('온라인 접수를 완료하지 못했습니다. 대표번호로 문의해 주세요.',true);return;}
      const kind=String(f.get('문의유형'));
      const test=name.value.trim()==='시스템 연결 테스트 (실제 문의 아님)'&&phone.value.trim()==='010-0000-0000';
      const data={
        access_key:accessKey,
        subject:(test?'[시스템 테스트 · 실제 문의 아님] ':'')+'[영등포 자이타워] '+kind,
        from_name:'영등포 자이타워 홈페이지',
        '문의유형':kind,'성함 또는 업체명':name.value.trim(),
        '연락처':phone.value.trim(),'관심유형':String(f.get('관심유형')),
        '희망방문일':String(f.get('희망방문일')||'미정'),
        '개인정보동의':'동의','국외처리동의':'동의',
        'h-captcha-response':challenge
      };
      busy=true;submitBtn.disabled=true;submitBtn.textContent='문의 전송 중…';status('문의 내용을 전달하고 있습니다.');
      try{
        const response=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(20000)});
        const result=await response.json();
        if(response.ok&&result.success===true){status('문의가 접수되었습니다. 담당자가 확인 후 연락드리겠습니다.');form.reset();}
        else status('온라인 접수를 완료하지 못했습니다. 보안 인증을 다시 확인하거나 대표번호 1800-9786으로 문의해 주세요.',true);
      }catch(_){status('전송 결과를 확인하지 못했습니다. 중복 신청을 피하려면 대표번호 1800-9786으로 확인해 주세요.',true);}
      finally{
        try{if(window.hcaptcha&&widgetId!==null)window.hcaptcha.reset(widgetId);}catch(_){}
        busy=false;submitBtn.disabled=false;submitBtn.textContent='방문예약 · 할인 견적 신청';
      }
    });
  }

  /* ---------- 9. Desktop-Only Phone Number Display (Mobile Keeps tel: Link) ---------- */
  const callDialog = document.getElementById('call-dialog');
  const callClose = document.getElementById('call-dialog-close');
  if (callDialog && callClose) {
    document.querySelectorAll('a[href^="tel:"]').forEach(link => {
      link.addEventListener('click', e => {
        if (window.matchMedia('(min-width: 761px)').matches) {
          e.preventDefault();
          callDialog.showModal();
        }
      });
    });
    callClose.addEventListener('click', () => callDialog.close());
    callDialog.addEventListener('click', e => {
      if (e.target === callDialog) callDialog.close();
    });
  }
})();
