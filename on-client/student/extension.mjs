// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.
export function createStudentView() {
  return {
    renderIdentity({ me, devices, sessions } = {}) {
      // 호출마다 새 DOM을 반환하여 이전 사용자 정보가 남지 않게 합니다.
      const root = document.createElement('section');
      const deviceStatus = { compliant: '보안 기준 충족', noncompliant: '보안 기준 미충족', unknown: '확인 불가' };
      const sessionStatus = { active: '활성', expired: '만료', revoked: '철회됨', unknown: '확인 불가' };
      const value = (v) => v === undefined || v === null || v === '' ? '확인 불가' : String(v);
      const line = (parent, text) => {
        const p = document.createElement('p');
        p.textContent = text;
        parent.append(p);
      };
      const device = (parent, d) => line(parent, '기기: ' + value(d?.label) + ' / ID: ' + value(d?.id) + ' / 상태: ' + (deviceStatus[d?.status] ?? '확인 불가'));
      const session = (parent, s) => line(parent, '세션 ID: ' + value(s?.id) + ' / 상태: ' + (sessionStatus[s?.status] ?? '확인 불가'));
      for (const [title, resource, render] of [
        ['현재 계정', me, (box, data) => {
          line(box, '사용자: ' + value(data?.user?.label) + ' / ID: ' + value(data?.user?.id));
          device(box, data?.device);
          session(box, data?.session);
        }],
        ['기기 목록', devices, (box, data) => {
          if (!Array.isArray(data)) return line(box, '확인 불가');
          if (!data.length) line(box, '등록된 기기 없음');
          for (const item of data) device(box, item);
        }],
        ['세션 목록', sessions, (box, data) => {
          if (!Array.isArray(data)) return line(box, '확인 불가');
          if (!data.length) line(box, '등록된 세션 없음');
          for (const item of data) session(box, item);
        }],
      ]) {
        const box = document.createElement('section');
        const heading = document.createElement('h3');
        heading.textContent = title;
        box.append(heading);
        root.append(box);
        const modes = { demo: '예제 자료', disconnected: '연결 없음', unknown: '확인 불가' };
        if (resource?.mode !== 'connected') line(box, modes[resource?.mode] ?? '확인 불가');
        if (resource?.status === 'loading') line(box, '불러오는 중');
        else if (resource?.status === 'error') line(box, '연결 실패: ' + value(resource.error?.message));
        else if (resource?.status === 'ok') render(box, resource.data);
        else line(box, '확인 불가');
      }
      return root;
    },
    renderDecision({ status = 'idle', mode, data, error, appId } = {}) {
      const root = document.createElement('section');
      root.setAttribute('aria-live', 'polite');
      const line = (text) => {
        const p = document.createElement('p');
        p.textContent = text;
        root.append(p);
      };
      const value = (v) => v === undefined || v === null || v === '' ? '확인 불가' : String(v);
      const heading = document.createElement('h3');
      heading.textContent = '업무 앱 접근 판정';
      root.append(heading);
      line('앱 ID: ' + value(appId ?? data?.appId));
      if (mode !== 'connected') {
        const modes = { demo: '예제 자료 · 실제 계정의 판정이 아닙니다.', disconnected: '연결 없음', unknown: '연결 상태 확인 불가' };
        line(modes[mode] ?? '연결 상태 확인 불가');
      }
      if (status === 'idle') {
        line('요청 전: 앱을 골라 접속을 요청하세요.');
      } else if (status === 'loading') {
        line('판정 확인 중: 접근 요청 결과를 기다리고 있습니다.');
      } else if (status === 'error') {
        line('요청 실패: ' + value(error?.message));
        line('요청 실패는 접근 거부 판정이 아닙니다. 접근 판정을 확인할 수 없습니다.');
      } else if (status === 'ok') {
        const decision = data?.decision;
        const labels = new Map([
          ['allow', '접근 허용(allow)'],
          ['deny', '접근 거부(deny)'],
          ['challenge', '추가 인증 또는 확인 필요(challenge)'],
          ['unknown', '판정 확인 불가(unknown)'],
        ]);
        line(labels.get(decision) ?? '판정 확인 불가(unknown)');
        if (!labels.has(decision)) line('수신한 판정 코드: ' + value(decision));
        line('판정 이유: ' + value(data?.reason));
        line('판정 시각: ' + value(data?.checkedAt));
        if (decision === 'allow') line('정책상 접근 허용이며 실제 앱 접속 성공을 보장하지 않습니다.');
        else if (decision === 'challenge') line('이 앱은 추가 인증 또는 확인 절차를 대신 수행하지 않습니다.');
        else if (decision !== 'deny') line('접근 허용 여부를 확인할 수 없습니다.');
      } else {
        line('요청 상태 확인 불가: 접근 판정을 확인할 수 없습니다.');
      }
      return root;
    },
    renderEvents({ status, mode, data, error } = {}) {
      // 호출마다 새 DOM을 만듭니다. 새 자료가 오면 이전 목록·필터·상세 선택이 남지 않습니다.
      const root = document.createElement('section');
      const add = (parent, tag, text) => {
        const node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        parent.append(node);
        return node;
      };
      const value = (v) => v === undefined || v === null || v === '' ? '확인 불가' : String(v);
      const kinds = { access: '접속 기록(access)', xdr: 'XDR 경보(xdr)' };
      const stateLabels = {
        access: { allowed: '접속 허용', denied: '접속 거부' },
        session: { active: '활성', expired: '만료', revoked: '철회됨' },
        device: { compliant: '보안 기준 충족', noncompliant: '보안 기준 미충족' },
      };
      const kindText = (kind) => Object.hasOwn(kinds, kind) ? kinds[kind] : '종류 확인 불가 · 받은 값: ' + value(kind);
      const appText = (appId) => appId ? String(appId) : '앱을 확인할 수 없음';
      const stateText = (group, v) => {
        if (Object.hasOwn(stateLabels[group], v)) return stateLabels[group][v] + '(' + v + ')';
        return v === 'unknown' || !v ? '확인 불가(unknown)' : '확인 불가(unknown) · 받은 값: ' + v;
      };
      const timeText = (at) => Number.isNaN(Date.parse(at))
        ? value(at)
        : new Date(at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) + ' (한국 시각) · 원래 값 ' + at;

      add(root, 'h3', '접속 기록·XDR 경보');
      if (mode !== 'connected') {
        const modes = { demo: '예제 자료 · 실제 계정의 기록이 아닙니다.', disconnected: '연결 없음', unknown: '연결 상태 확인 불가' };
        add(root, 'p', modes[mode] ?? '연결 상태 확인 불가');
      }
      if (status === 'loading') {
        add(root, 'p', '기록을 불러오는 중입니다.');
        return root;
      }
      if (status === 'error') {
        add(root, 'p', '기록을 불러오지 못했습니다: ' + value(error?.message));
        if (error?.code === 'CONTRACT_MISMATCH') add(root, 'p', '받은 기록의 형식을 확인할 수 없습니다(확인 불가).');
        return root;
      }
      if (status !== 'ok' || !Array.isArray(data)) {
        add(root, 'p', '기록 상태를 확인할 수 없습니다(확인 불가).');
        return root;
      }
      add(root, 'p', '조회 범위: 본인의 최근 기록 최대 40건입니다. 전체 이력이나 실시간 전체 위협 탐지가 아닙니다.');
      if (data.length === 0) {
        add(root, 'p', '표시할 기록이 없습니다.');
        return root;
      }

      // 받은 배열은 그대로 두고 복사본을 최신순으로 정렬합니다.
      const events = [...data].sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0));
      const controls = add(root, 'div');
      const makeFilter = (name, values, label) => {
        const wrap = add(controls, 'label', name + ' ');
        const select = add(wrap, 'select');
        select.setAttribute('aria-label', name);
        add(select, 'option', '전체').value = 'all';
        for (const v of new Set(values.filter(Boolean))) add(select, 'option', label(v)).value = v;
        select.value = 'all';
        select.addEventListener('change', () => renderList());
        return select;
      };
      const kindFilter = makeFilter('기록 종류', events.map((e) => e.kind), kindText);
      const appFilter = makeFilter('업무 앱', events.map((e) => e.appId), appText);
      const accessFilter = makeFilter('접속 상태', events.map((e) => e.state?.access), (v) => stateText('access', v));
      const count = add(root, 'p');
      const list = add(root, 'ul');

      const showDetail = (row, event) => {
        const detail = add(row, 'div');
        detail.setAttribute('data-student-event-detail', event.id);
        add(detail, 'p', '사건 ID: ' + value(event.id));
        add(detail, 'p', '앱 ID: ' + appText(event.appId));
        for (const [title, rows] of [['근거(evidence)', event.evidence], ['규칙(rules)', event.rules]]) {
          add(detail, 'h4', title);
          if (!Array.isArray(rows)) add(detail, 'p', '확인 불가');
          else if (rows.length === 0) add(detail, 'p', '기록된 항목 없음');
          else {
            const items = add(detail, 'ul');
            for (const item of rows) add(items, 'li', value(item?.id) + ': ' + value(item?.text));
          }
        }
        add(detail, 'h4', '상태');
        add(detail, 'p', '접속 상태(access): ' + stateText('access', event.state?.access));
        add(detail, 'p', '세션 상태(session): ' + stateText('session', event.state?.session));
        add(detail, 'p', '기기 상태(device): ' + stateText('device', event.state?.device));
        return detail;
      };

      let open = null; // 한 번에 한 기록의 상세만 표시합니다.
      const closeDetail = () => {
        if (!open) return;
        open.detail.remove();
        open.button.setAttribute('aria-expanded', 'false');
        open = null;
      };
      function renderList() {
        open = null;
        const shown = events.filter((e) => (kindFilter.value === 'all' || e.kind === kindFilter.value)
          && (appFilter.value === 'all' || e.appId === appFilter.value)
          && (accessFilter.value === 'all' || e.state?.access === accessFilter.value));
        count.textContent = '표시 ' + shown.length + '건 / 받은 기록 ' + events.length + '건';
        list.replaceChildren();
        if (shown.length === 0) add(list, 'li', '선택한 필터에 맞는 기록이 없습니다.');
        for (const event of shown) {
          const row = add(list, 'li');
          row.setAttribute('data-student-event-id', event.id);
          add(row, 'p', '사건 ID: ' + value(event.id));
          add(row, 'p', '시각: ' + timeText(event.at));
          add(row, 'p', '종류: ' + kindText(event.kind));
          add(row, 'p', '앱: ' + appText(event.appId));
          add(row, 'p', '요약: ' + value(event.summary));
          const button = add(row, 'button', event.id + ' 상세');
          button.type = 'button';
          button.setAttribute('aria-expanded', 'false');
          button.addEventListener('click', () => {
            const same = open?.button === button;
            closeDetail();
            if (same) return;
            open = { button, detail: showDetail(row, event) };
            button.setAttribute('aria-expanded', 'true');
          });
        }
      }
      renderList();
      return root;
    },
    renderStatus() { return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.'; },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}
