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
        // 앱에 연결되지 않은 조치는 비활성 안내만 표시하며 어떤 요청도 보내지 않습니다.
        for (const action of Array.isArray(event.supportedActions) ? event.supportedActions : []) {
          const unsupported = add(detail, 'button', action + ' 미지원');
          unsupported.type = 'button';
          unsupported.disabled = true;
          add(detail, 'p', '아직 지원하지 않는 조치입니다. 조치 실행 연결은 준비 중이며 요청을 보내지 않습니다.');
        }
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
    renderStatus({ devices, sessions, notifications, diagnostics, mode } = {}) {
      // 호출마다 새 DOM을 반환하므로, 다시 불러와 성공하면 이전 실패 안내가 남지 않습니다.
      const root = document.createElement('section');
      const add = (parent, tag, text) => {
        const node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        parent.append(node);
        return node;
      };
      // 토큰·API 키처럼 보이는 문자열은 화면과 복사 내용에서 가립니다.
      const value = (v) => (typeof v !== 'string' && typeof v !== 'number') || v === ''
        ? '확인 불가'
        : String(v).replace(/bearer\s+\S+|\bsk-[A-Za-z0-9_-]{8,}|\beyJ[A-Za-z0-9_.-]{10,}/gi, '[가림]');
      const deviceLabels = { compliant: '보안 기준 충족', noncompliant: '보안 기준 미충족', unknown: '확인 불가' };
      const sessionLabels = { active: '활성', expired: '만료', revoked: '철회됨', unknown: '확인 불가' };
      const stateText = (labels, v) => (Object.hasOwn(labels, v) ? labels[v] : '확인 불가') + '(' + value(v) + ')';
      const modeNotice = (parent, m) => {
        if (m === 'connected') return;
        const modes = { demo: '예제 자료 · 실제 계정의 정보가 아닙니다.', disconnected: '연결 없음', unknown: '연결 상태 확인 불가' };
        add(parent, 'p', modes[m] ?? '연결 상태 확인 불가');
      };
      const failure = (parent, name, error, how) => {
        const timeout = error?.code === 'TIMEOUT' ? '시간 초과 · ' : '';
        add(parent, 'p', timeout + name + ' 정보를 불러오지 못했습니다: ' + value(error?.message));
        add(parent, 'p', '다시 시도는 ' + how + ' 버튼을 직접 누르세요. 자동으로 다시 요청하지 않습니다.');
      };
      const block = (title) => {
        const box = add(root, 'section');
        add(box, 'h3', title);
        return box;
      };

      modeNotice(root, mode);
      const list = (title, name, resource, emptyText, describe, note) => {
        const box = block(title);
        if (note) add(box, 'p', note);
        if (resource?.mode !== mode) modeNotice(box, resource?.mode);
        if (resource?.status === 'loading') add(box, 'p', name + ' 정보를 불러오는 중입니다.');
        else if (resource?.status === 'error') failure(box, name, resource.error, '위쪽 다시 불러오기');
        else if (resource?.status === 'ok' && Array.isArray(resource.data)) {
          if (resource.data.length === 0) add(box, 'p', emptyText);
          else {
            const items = add(box, 'ul');
            for (const item of resource.data) add(items, 'li', describe(item));
          }
        } else add(box, 'p', name + ' 상태 확인 불가');
      };
      list('등록 기기', '기기', devices, '등록된 기기가 없습니다.',
        (d) => '기기: ' + value(d?.label) + ' / 상태: ' + stateText(deviceLabels, d?.status));
      list('현재 세션', '세션', sessions, '현재 연결이 없습니다.',
        (s) => '세션 ID: ' + value(s?.id) + ' / 상태: ' + stateText(sessionLabels, s?.status),
        '지금 검증된 연결 하나만 표시합니다.');

      const alerts = block('알림');
      if (!Array.isArray(notifications)) add(alerts, 'p', '알림 상태 확인 불가');
      else if (notifications.length === 0) add(alerts, 'p', '주의할 알림이 없습니다.');
      else {
        const items = add(alerts, 'ul');
        for (const n of notifications) add(items, 'li', '자료: ' + value(n?.resource) + ' / 코드: ' + value(n?.code) + ' / 내용: ' + value(n?.message));
      }

      const diag = block('도움정보');
      let safe = null;
      if (diagnostics?.status === 'loading') add(diag, 'p', '도움정보를 불러오는 중입니다.');
      else if (diagnostics?.status === 'error') failure(diag, '도움', diagnostics.error, '도움정보 불러오기');
      else if (diagnostics?.status === 'ok' && diagnostics.data) {
        // 허용한 여섯 항목만 옮겨 담습니다. 나머지 값은 표시하거나 복사하지 않습니다.
        const d = diagnostics.data;
        safe = {
          requestId: value(d.requestId),
          component: value(d.component),
          version: value(d.version),
          checkedAt: value(d.checkedAt),
          'engine.mode': value(d.engine?.mode),
          'engine.code': value(d.engine?.code),
        };
        for (const [key, v] of Object.entries(safe)) add(diag, 'p', key + ': ' + v);
      } else if (diagnostics?.status === 'idle') add(diag, 'p', '아직 조회하지 않았습니다. 도움정보 불러오기 버튼을 누르세요.');
      else add(diag, 'p', '도움정보 상태 확인 불가');

      add(diag, 'p', '이 정보는 도움을 요청할 때 쓰도록 복사하는 것입니다. 버튼을 누를 때만 위의 항목을 복사합니다.');
      const button = add(diag, 'button', '도움정보 복사');
      button.type = 'button';
      button.disabled = !safe;
      const result = add(diag, 'p');
      result.setAttribute('role', 'status');
      button.addEventListener('click', async () => {
        if (!safe) return;
        try {
          await navigator.clipboard.writeText(JSON.stringify(safe, null, 2));
          result.textContent = '도움정보를 클립보드에 복사했습니다.';
        } catch {
          result.textContent = '복사하지 못했습니다. 위 항목을 직접 선택해 복사하세요.';
        }
      });
      return root;
    },
    renderVulnerabilities({ status, mode, data, error } = {}) {
      // 호출마다 새 DOM을 만들어 조회 중·실패 시 이전 표가 남지 않게 합니다. 학생 코드는 직접 조회하지 않습니다.
      const root = document.createElement('section');
      const add = (parent, tag, text) => {
        const node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        parent.append(node);
        return node;
      };
      const line = (text) => add(root, 'p', text);
      const value = (v) => (typeof v !== 'string' && typeof v !== 'number') || v === ''
        ? '확인 불가'
        : String(v).replace(/bearer\s+\S+|\bsk-[A-Za-z0-9_-]{8,}|\beyJ[A-Za-z0-9_.-]{10,}/gi, '[가림]');
      // ^1.2.0 같은 범위는 설치 버전으로 표시하지 않습니다.
      const exactVersion = (v) => typeof v === 'string' && /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(v);
      const scanLabels = {
        complete: '모두 조회(complete)',
        partial: '일부 조회 실패(partial) · 아래 결과는 전체 결과가 아닙니다.',
        not_checked: '아직 조회 안 함(not_checked) · 승인된 공개 조회 대상 없음 등으로 조회하지 않았습니다.',
        not_configured: '조회 준비 미완료(not_configured) · 조회 대상 프로젝트 설정이 필요하며 운영자가 준비합니다.',
        unverifiable: 'lock 파일 확인 불가(unverifiable)',
      };
      const packageLabels = {
        known_vulnerabilities: '알려진 항목 있음(known_vulnerabilities)',
        none_found: '알려진 항목 없음(none_found) · 조회한 범위와 시점 기준이며 안전을 보장하지 않습니다.',
        unverifiable: '조회 확인 불가(unverifiable)',
      };
      const retry = '다시 조회하려면 제공 화면의 설치 패키지 조회 버튼을 직접 누르세요. 자동으로 다시 조회하지 않습니다.';

      if (mode === 'demo') line('예제 응답(demo) · 실제 조회 결과가 아닙니다.');
      if (status === 'idle') {
        line('조회 전');
        line(retry);
        return root;
      }
      if (status === 'loading') {
        line('조회 중 · 이전 결과는 현재 결과가 아닙니다.');
        return root;
      }
      if (status === 'error') {
        line('조회 실패: ' + value(error?.message));
        if (error?.code) line('코드: ' + value(error.code));
        line('취약점 유무를 확인할 수 없습니다. 이전 결과는 현재 결과가 아닙니다.');
        line(retry);
        return root;
      }
      if (status !== 'ok' || !data) {
        line('조회 상태 확인 불가 · 취약점 유무를 확인할 수 없습니다.');
        line(retry);
        return root;
      }

      line('전체 조회 상태: ' + (Object.hasOwn(scanLabels, data.status) ? scanLabels[data.status] : '확인 불가 · 받은 값: ' + value(data.status)));
      line('package-lock.json과 설치된 node_modules의 메타데이터를 대조한 결과입니다.');
      if (data.code !== undefined) line('코드: ' + value(data.code));
      if (data.lockfileVersion !== undefined) line('lockfileVersion: ' + value(data.lockfileVersion));
      if (data.lockfileHash !== undefined) line('lockfileHash: ' + value(data.lockfileHash));
      if (data.checkedAt !== undefined) line('checkedAt: ' + value(data.checkedAt));
      if (data.excluded?.count !== undefined) line('조회에서 제외: ' + value(data.excluded.count) + '건 · 제외된 패키지의 취약점 유무는 알 수 없습니다.');

      const packages = Array.isArray(data.packages) ? data.packages : [];
      if (packages.length === 0) {
        line('표시할 패키지 조회 결과가 없습니다. 취약점 유무를 판단할 수 없습니다.');
        line(retry);
        return root;
      }
      const list = add(root, 'ul');
      for (const pkg of packages) {
        const row = add(list, 'li');
        row.setAttribute('data-student-package-name', pkg?.name ?? '');
        row.setAttribute('data-student-package-version', pkg?.version ?? '');
        const findings = Array.isArray(pkg?.vulnerabilities) ? pkg.vulnerabilities : [];
        add(row, 'p', '패키지: ' + value(pkg?.name));
        add(row, 'p', '설치 버전: ' + (exactVersion(pkg?.version) ? value(pkg.version) : '정확한 버전 확인 불가'));
        let label = Object.hasOwn(packageLabels, pkg?.status) ? packageLabels[pkg.status] : '조회 확인 불가';
        if (pkg?.status === 'unverifiable' && findings.length) label = '일부 확인·전체 조회 확인 불가(unverifiable) · 받은 취약점 ID는 유지합니다.';
        if (pkg?.status === 'none_found' && findings.length) label = '조회 확인 불가 · 상태와 취약점 목록이 일치하지 않습니다.';
        add(row, 'p', '상태: ' + label);
        add(row, 'p', 'source: ' + value(pkg?.source));
        add(row, 'p', 'checkedAt: ' + value(pkg?.checkedAt));
        if (findings.length) {
          const items = add(row, 'ul');
          for (const finding of findings) add(items, 'li', 'id: ' + value(finding?.id) + ' / modified: ' + value(finding?.modified));
        }
      }
      line(retry);
      return root;
    },
    renderAiConnection({ status, mode, data, error, checkedAt } = {}) {
      // 호출마다 새 DOM을 반환하므로 현재 점검 결과만 남고, 이전 성공·오류 안내는 지워집니다.
      const root = document.createElement('section');
      const line = (text) => {
        const p = document.createElement('p');
        p.textContent = text;
        root.append(p);
      };
      // 토큰·API 키처럼 보이는 문자열은 가립니다.
      const value = (v) => (typeof v !== 'string' && typeof v !== 'number') || v === ''
        ? '확인 불가'
        : String(v).replace(/bearer\s+\S+|\bsk-[A-Za-z0-9_-]{8,}|\beyJ[A-Za-z0-9_.-]{10,}/gi, '[가림]');
      const causes = [
        [['ON_AI_PROVISIONING_PENDING', 'ON_AI_TRANSPORT_PENDING', 'ON_AI_AUTHORIZATION_CHANGED', 'AI_REQUEST_UNVERIFIED'],
          '권한 준비 중·확인 불가: 담당자에게 계정 연결과 앱 권한 확인을 요청하세요. 권한 준비는 운영 측 작업이며 학생의 잘못이 아닙니다.'],
        [['ON_AI_LOGIN_REQUIRED', 'ON_AI_LOGIN_EXPIRED', 'ON_AI_LOGIN_REJECTED', 'WB_CLCO_AUTH_REQUIRED', 'WB_CLCO_INVALID_TOKEN', 'SUBJECT_SCOPE_UNVERIFIED'],
          '인증 실패: 계정 연결을 다시 확인하고, 해결되지 않으면 담당자에게 확인하세요.'],
        [['WB_CLCO_ACCESS_BLOCKED'], '접근 제한: 계정 연결을 다시 확인하고 담당자에게 이용 권한을 확인하세요.'],
        [['WB_CLCO_COHORT_BUDGET_EXHAUSTED', 'WB_CLCO_LIMIT_REACHED'], '사용량·이용 한도: 담당자에게 확인하세요.'],
        [['WB_CLCO_SESSION_CLOSED'], '이용 시간 아님: AI 이용 시간을 확인하세요.'],
        [['WB_CLCO_RATE_LIMITED'], '요청 제한: 잠시 뒤 직접 다시 점검하세요.'],
        [['TIMEOUT', 'WB_CLCO_TIMEOUT', 'REQUEST_TIMEOUT', 'ENGINE_TIMEOUT', 'ON_AI_LOGIN_TIMEOUT'], '시간 초과: 잠시 뒤 직접 다시 점검하세요.'],
        [['NETWORK_ERROR', 'WB_CLCO_NETWORK_ERROR', 'WB_CLCO_SERVER_UNAVAILABLE', 'ON_AI_LOGIN_UNAVAILABLE'], '네트워크 오류: 연결을 확인하고 잠시 뒤 직접 다시 점검하세요.'],
        [['CANCELLED', 'WB_CLCO_CANCELLED', 'REQUEST_CANCELLED'], '취소됨: 이전 결과는 현재 결과가 아닙니다.'],
        [['ON_AI_MODEL_LIST_EMPTY', 'MODEL_NOT_CONFIGURED'], '사용할 수 있는 모델 없음: 담당자에게 모델 허용 설정 확인을 요청하세요.'],
      ];
      const retry = '다시 점검하려면 현재 API 연결 점검 버튼을 직접 누르세요. 자동으로 다시 점검하지 않습니다.';

      if (status === 'idle') {
        line('AI 연결 점검 전입니다.');
      } else if (status === 'loading') {
        line('AI 연결 점검 중입니다.');
      } else if (status === 'error') {
        line('AI 연결 점검 실패');
        line('코드: ' + value(error?.code));
        line('내용: ' + value(error?.message));
        line(causes.find(([codes]) => codes.includes(error?.code))?.[1] ?? '원인 확인 불가: 담당자에게 확인하세요.');
        line(retry);
      } else if (status === 'ok' && data?.transportChecked === true) {
        if (mode === 'demo') line('예제 응답(demo) · 실제 연결 결과가 아닙니다.');
        if (data.audienceAuthorization === 'test') line('시험 연결 점검(test) · 실제 앱 권한 확인이 아닙니다.');
        else if (data.audienceAuthorization === 'verified') line('앱 권한 확인 후 점검(verified) · 점검 시각 기준입니다.');
        else line('앱 권한 확인 불가');
        line('응답 모델 수(modelCount): ' + value(data.modelCount));
        if (data.modelCount === 0) line('사용할 수 있는 모델 없음: 담당자에게 모델 허용 설정 확인을 요청하세요.');
        line('점검 시각(checkedAt): ' + value(checkedAt));
        line('연결만 점검했습니다. 사건 설명은 아직 실행하지 않았습니다.');
        line(retry);
      } else {
        line('AI 연결 상태 확인 불가');
        line(retry);
      }
      return root;
    },
    renderExplanation({ event, explanation, checkedAt } = {}) {
      // 호출마다 새 DOM을 만듭니다. 다른 기록 선택·새로고침·실패 시 이전 설명과 성공 속성이 남지 않습니다.
      const root = document.createElement('section');
      const add = (parent, tag, text) => {
        const node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        parent.append(node);
        return node;
      };
      const line = (text) => add(root, 'p', text);
      const value = (v) => (typeof v !== 'string' && typeof v !== 'number') || v === ''
        ? '확인 불가'
        : String(v).replace(/bearer\s+\S+|\bsk-[A-Za-z0-9_-]{8,}|\beyJ[A-Za-z0-9_.-]{10,}/gi, '[가림]');
      const list = (title, rows) => {
        add(root, 'h4', title);
        const items = add(root, 'ul');
        for (const text of rows) add(items, 'li', text);
      };
      const reject = (reason) => {
        line('이 AI 설명은 사용할 수 없습니다: ' + reason);
        if (explanation?.error?.code) line('코드: ' + value(explanation.error.code));
        line('기록은 그대로입니다.');
        return root;
      };

      const status = explanation?.status;
      // 실패는 기록이 없어도(event 가 null 이어도) 먼저 알립니다.
      if (status === 'error') {
        const code = explanation.error?.code;
        line('AI 설명 실패: ' + value(explanation.error?.message));
        line('코드: ' + value(code));
        if (code === 'ON_AI_INVALID_INPUT') line('까닭: 설명에 필요한 근거 또는 규칙이 부족합니다.');
        if (code === 'ON_AI_INVALID_OUTPUT') line('까닭: AI 응답의 근거·조치·형식이 기록과 맞지 않습니다.');
        line('기록은 그대로입니다. AI 설명 실패는 과제 실패가 아닙니다.');
        return root;
      }
      if (!event) {
        line('보안 기록에서 기록을 먼저 고르세요.');
        return root;
      }
      if (status === 'loading') {
        line('AI 설명을 요청하는 중입니다. 사건 ID: ' + value(event.id));
        return root;
      }
      if (status === 'idle') {
        line('요청한 AI 설명이 없습니다. 보안 기록에서 설명을 직접 요청하세요.');
        return root;
      }
      if (status !== 'ok') {
        line('AI 설명 상태 확인 불가');
        return root;
      }

      const data = explanation.data;
      if (!event.id || typeof data?.summary !== 'string' || !data.summary.trim()) return reject('설명 자료가 없습니다.');
      if (data.executed !== false) return reject('AI 응답에 조치를 실행했다는 표시가 있거나 실행 여부를 확인할 수 없습니다.');
      if (data.requiresHumanConfirmation !== true) return reject('사람 확인 필요 표시가 없습니다.');
      const evidence = new Map((Array.isArray(event.evidence) ? event.evidence : []).map((item) => [item?.id, item?.text]));
      // 현재 기록에 있는 근거 ID만 인정합니다. 없는 ID를 만들어 맞추지 않습니다.
      const bound = (ids) => Array.isArray(ids) && ids.length > 0 && ids.every((id) => evidence.has(id));
      const proposals = Array.isArray(data.proposals) ? data.proposals : null;
      if (evidence.size === 0) return reject('근거가 맞지 않음 · 이 기록에는 근거가 없어 설명을 확인할 수 없습니다(근거 부족).');
      if (!bound(data.evidenceIds) || !proposals || !proposals.every((p) => bound(p?.evidenceIds))) {
        return reject('근거가 맞지 않음 · 인용한 근거 ID가 선택한 기록의 근거와 일치하지 않습니다.');
      }
      const supported = Array.isArray(event.supportedActions) ? event.supportedActions : [];
      if (!proposals.every((p) => supported.includes(p.action))) return reject('이 기록이 지원하지 않는 조치가 제안됐습니다.');

      root.setAttribute('data-student-explanation-event', event.id);
      if (explanation.mode === 'demo') line('예제 응답(demo) · 실제 AI 설명이 아닙니다.');
      line('사건 ID: ' + value(event.id));
      add(root, 'h3', 'AI 설명(참고용)');
      line(value(data.summary));
      line('AI 설명은 해석입니다. 사실 판단은 아래 근거와 연동 시스템이 알려 준 상태로 하세요.');
      list('인용한 근거', data.evidenceIds.map((id) => value(id) + ' — ' + value(evidence.get(id))));
      const rules = Array.isArray(event.rules) ? event.rules : [];
      list('규칙', rules.length ? rules.map((rule) => value(rule?.id) + ' — ' + value(rule?.text)) : ['확인 불가']);
      const known = {
        access: ['접속', ['allowed', 'denied']],
        session: ['세션', ['active', 'expired', 'revoked']],
        device: ['기기', ['compliant', 'noncompliant']],
      };
      const unknown = Object.entries(known)
        .filter(([key, [, values]]) => !values.includes(event.state?.[key]))
        .map(([, [name]]) => name + ': 확인 불가(unknown)');
      list('확인할 수 없는 현재 상태', unknown.length ? unknown : ['없음']);
      add(root, 'h4', '조치 제안');
      if (proposals.length === 0) {
        line(supported.length === 0
          ? '연동 시스템이 지원하는 조치가 없어 제안이 없습니다(정상).'
          : 'AI가 제안한 조치가 없습니다.');
      } else {
        const items = add(root, 'ul');
        for (const p of proposals) {
          add(items, 'li', value(p.action) + ' — 이유: ' + value(p.reason) + ' (근거 ' + p.evidenceIds.map(value).join(', ') + ') · 사람 확인이 필요하며 실행되지 않았습니다.');
        }
      }
      line('확인 시각: ' + value(checkedAt));
      return root;
    },
    renderAction({ status, event, actionId, target, receipt, observation, message, confirmationExpiresAt, error } = {}) {
      // 호출마다 새 DOM을 만들어 이전 대상·요청·결과가 남지 않게 합니다. 버튼·요청·확인 티켓은 다루지 않습니다.
      const root = document.createElement('section');
      const line = (text) => {
        const p = document.createElement('p');
        p.textContent = text;
        root.append(p);
      };
      const has = (v) => (typeof v === 'string' && v !== '') || typeof v === 'number';
      const value = (v) => has(v)
        ? String(v).replace(/bearer\s+\S+|\bsk-[A-Za-z0-9_-]{8,}|\beyJ[A-Za-z0-9_.-]{10,}|\bac-on-[A-Za-z0-9_-]{20,}/gi, '[가림]')
        : '확인 불가';
      const recheck = '제공 화면의 「연동 시스템 결과만 재조회」로 결과를 확인하세요. 같은 조치를 다시 실행하지 마세요.';

      // 받은 결과가 지금 보고 있는 사건·조치의 것인지 먼저 확인합니다.
      const mismatch = Boolean(receipt && ((receipt.eventId && receipt.eventId !== event?.id)
        || (receipt.actionId && receipt.actionId !== actionId)));
      const confirmed = status === 'succeeded' && !mismatch && observation?.effectApplied === true
        && has(observation.observedAt) && has(event?.id) && has(receipt?.receiptId) && !receipt.superseded;
      const shown = mismatch || (status === 'succeeded' && !confirmed) ? 'unknown' : status;

      if (shown === 'idle') {
        line('아직 미실행(idle)');
        if (message) line(value(message));
        line('연동 시스템이 지원하는 조치가 없는 기록에는 「조치 준비」 버튼이 나오지 않으며, 정상입니다.');
      } else if (shown === 'loading') {
        line('조치 준비 또는 결과 조회 중(loading) · 결과가 아직 확인되지 않았습니다.');
      } else if (shown === 'prepared') {
        line('준비됨·미실행(prepared)');
        line('확인 기한(confirmationExpiresAt): ' + value(confirmationExpiresAt));
        line('대상과 조치를 확인한 사람이 제공 화면의 「대상과 조치를 확인했으며 집행합니다」 버튼을 직접 눌러야 서버에 전달됩니다.');
      } else if (shown === 'executing') {
        line('서버에 전달 중(executing) · 결과가 아직 확인되지 않았습니다.');
        line('같은 조치를 다시 실행하지 마세요.');
      } else if (shown === 'pending') {
        line('서버 접수·처리 중(pending) · 접수 응답(ACK)은 효과 확인이 아니며 결과가 아직 확인되지 않았습니다.');
        line(recheck);
      } else if (shown === 'succeeded') {
        line('효과 확인(succeeded)');
        line('관측 시각(observedAt): ' + value(observation.observedAt));
        line('effectApplied: true');
      } else if (shown === 'denied' || shown === 'failed') {
        line(shown === 'denied' ? '거절(denied) · 연동 시스템이 조치를 거절했습니다.' : '실패(failed) · 연동 시스템이 조치를 처리하지 못했습니다.');
        line('내용: ' + value(error?.message || message));
      } else if (shown === 'expired') {
        line('확인 기한 지남(expired) · 조치를 다시 준비하고 대상을 확인하세요.');
      } else if (shown === 'error') {
        line('요청 처리 안 됨(error)');
        line('코드: ' + value(error?.code));
        line('내용: ' + value(error?.message));
      } else {
        line('결과 불명(unknown) · 효과 없음으로도 성공으로도 판단하지 마세요.');
        if (mismatch) line('받은 결과가 현재 사건·조치와 일치하지 않아 표시하지 않습니다.');
        if (error) line('코드: ' + value(error.code) + ' / 내용: ' + value(error.message));
        line(recheck);
      }

      if (has(event?.id)) line('사건 ID: ' + value(event.id));
      const evidenceIds = (Array.isArray(event?.evidence) ? event.evidence : []).map((item) => item?.id).filter(has);
      if (evidenceIds.length) line('근거 ID: ' + evidenceIds.map(value).join(', '));
      if (has(actionId)) line('조치(actionId): ' + value(actionId));
      if (has(target?.id)) line('실제 대상(target.id): ' + value(target.id));
      if (has(target?.generation)) line('대상 세대(target.generation): ' + value(target.generation));
      if (!mismatch) {
        if (has(receipt?.requestId)) line('요청 번호(requestId): ' + value(receipt.requestId));
        if (has(receipt?.receiptId)) line('영수증(receiptId): ' + value(receipt.receiptId));
        if (has(receipt?.version)) line('버전(version): ' + value(receipt.version));
        if (receipt?.superseded) line('이전 조회는 최신 결과를 대신하지 않습니다(superseded).');
        if (has(event?.id) && has(receipt?.requestId)) {
          root.setAttribute('data-student-action-event', event.id);
          root.setAttribute('data-student-action-request', receipt.requestId);
        }
      }
      line('AI 제안은 실행이 아닙니다. 「조치 화면 취소」는 서버에 이미 보낸 요청을 철회하지 않습니다.');
      return root;
    },
  };
}
