// 투두리스트 데이터 관리
class TodoManager {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentMonth = new Date();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderTodoList();
        this.renderCalendar();
        this.setDefaultDate();
    }

    setupEventListeners() {
        // 할 일 추가
        document.getElementById('addBtn').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 탭 전환
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchView(e.target.dataset.view));
        });

        // 달력 네비게이션
        document.getElementById('prevMonth').addEventListener('click', () => this.changeMonth(-1));
        document.getElementById('nextMonth').addEventListener('click', () => this.changeMonth(1));
    }

    // 오늘 날짜를 로컬 기준으로 반환하는 함수
    getLocalTodayString() {
        return this.getLocalDateString(new Date());
    }
    // 임의의 Date 객체를 로컬 기준 yyyy-mm-dd로 반환
    getLocalDateString(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    setDefaultDate() {
        const today = this.getLocalTodayString();
        document.getElementById('todoDate').value = today;
    }

    addTodo() {
        const input = document.getElementById('todoInput');
        const dateInput = document.getElementById('todoDate');
        
        const text = input.value.trim();
        const date = dateInput.value;

        if (!text || !date) {
            alert('할 일과 날짜를 모두 입력해주세요!');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.renderTodoList();
        this.renderCalendar();

        input.value = '';
        input.focus();
    }

    deleteTodo(id) {
        if (confirm('정말로 이 할 일을 삭제하시겠습니까?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.renderTodoList();
            this.renderCalendar();
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodoList();
            this.renderCalendar();
        }
    }

    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;

        const newText = prompt('할 일을 수정하세요:', todo.text);
        if (newText !== null && newText.trim() !== '') {
            todo.text = newText.trim();
            this.saveTodos();
            this.renderTodoList();
            this.renderCalendar();
        }
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    renderTodoList() {
        const todoList = document.getElementById('todoList');
        todoList.innerHTML = '';

        if (this.todos.length === 0) {
            todoList.innerHTML = '<p style="text-align: center; color: #a0aec0; font-style: italic;">할 일이 없습니다. 새로운 할 일을 추가해보세요!</p>';
            return;
        }

        // 날짜별로 정렬
        const sortedTodos = [...this.todos].sort((a, b) => {
            if (a.date === b.date) {
                return new Date(a.createdAt) - new Date(b.createdAt);
            }
            return a.date.localeCompare(b.date);
        });

        sortedTodos.forEach(todo => {
            const todoItem = document.createElement('div');
            todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            const dateObj = new Date(todo.date);
            const formattedDate = `${dateObj.getFullYear()}년 ${dateObj.getMonth() + 1}월 ${dateObj.getDate()}일`;

            todoItem.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <div class="todo-content">
                    <div class="todo-text">${todo.text}</div>
                    <div class="todo-date">${formattedDate}</div>
                </div>
                <div class="todo-actions">
                    <button class="edit-btn" data-id="${todo.id}" data-action="edit">수정</button>
                    <button class="delete-btn" data-id="${todo.id}" data-action="delete">삭제</button>
                </div>
            `;

            // 체크박스 이벤트
            const checkbox = todoItem.querySelector('.todo-checkbox');
            checkbox.addEventListener('change', () => this.toggleTodo(todo.id));

            todoList.appendChild(todoItem);
        });

        // 수정/삭제 버튼 이벤트 위임
        todoList.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const id = Number(btn.dataset.id);
            if (btn.dataset.action === 'edit') this.editTodo(id);
            if (btn.dataset.action === 'delete') this.deleteTodo(id);
        });
    }

    renderCalendar() {
        const calendarDays = document.getElementById('calendarDays');
        const currentMonthEl = document.getElementById('currentMonth');
        
        const year = this.currentMonth.getFullYear();
        const month = this.currentMonth.getMonth();
        
        currentMonthEl.textContent = `${year}년 ${month + 1}월`;
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        calendarDays.innerHTML = '';
        
        const today = this.getLocalTodayString();
        
        for (let i = 0; i < 42; i++) {
            const currentDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
            
            const dateString = this.getLocalDateString(currentDate);
            const isCurrentMonth = currentDate.getMonth() === month;
            const isToday = dateString === today;
            
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            if (!isCurrentMonth) dayElement.classList.add('other-month');
            if (isToday) dayElement.classList.add('today');
            
            const dayNumber = document.createElement('div');
            dayNumber.className = 'calendar-day-number';
            dayNumber.textContent = currentDate.getDate();
            
            const todosContainer = document.createElement('div');
            todosContainer.className = 'calendar-todos';
            
            // 해당 날짜의 할 일들 필터링
            const dayTodos = this.todos.filter(todo => todo.date === dateString);
            dayTodos.forEach(todo => {
                const todoElement = document.createElement('div');
                todoElement.className = 'calendar-todo';
                todoElement.textContent = todo.completed ? `✓ ${todo.text}` : todo.text;
                todosContainer.appendChild(todoElement);
            });
            
            dayElement.appendChild(dayNumber);
            dayElement.appendChild(todosContainer);
            calendarDays.appendChild(dayElement);
        }
    }

    changeMonth(delta) {
        this.currentMonth.setMonth(this.currentMonth.getMonth() + delta);
        this.renderCalendar();
    }

    switchView(view) {
        // 탭 버튼 활성화 상태 변경
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        
        // 뷰 콘텐츠 전환
        document.querySelectorAll('.view-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${view}View`).classList.add('active');
        
        // 달력 뷰로 전환할 때 달력 다시 렌더링
        if (view === 'calendar') {
            this.renderCalendar();
        }
    }
}

// 애플리케이션 초기화
const todoManager = new TodoManager(); 