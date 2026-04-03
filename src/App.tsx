import { useState, useEffect, useRef as useRef2, KeyboardEvent, useCallback, useRef } from 'react'

type Priority = 'high' | 'medium' | 'low'
type Theme = 'white' | 'dark' | 'ocean' | 'sunset' | 'forest'
type SortBy = 'created' | 'dueDate' | 'priority' | 'name'
type RepeatType = 'none' | 'daily' | 'weekly' | 'monthly'

interface SubTask {
  id: number
  text: string
  completed: boolean
}

interface Todo {
  id: number
  text: string
  description: string
  completed: boolean
  priority: Priority
  dueDate?: string
  tags: string[]
  subTasks: SubTask[]
  repeat: RepeatType
  createdAt: number
  timeSpent: number
  selected: boolean
}

interface DeletedTodo extends Todo {
  deletedAt: number
}

const STORAGE_KEY = 'todos'
const THEME_KEY = 'theme'
const DELETED_KEY = 'deleted_todos'

const themes = {
  white: {
    name: '纯净白',
    primary: '#3b82f6',
    primaryDark: '#1d4ed8',
    accent: '#06b6d4',
    danger: '#ef4444',
    warning: '#f59e0b',
    success: '#22c55e',
    bg: 'linear-gradient(135deg, #e0f2fe 0%, #f3e8ff 100%)',
    cardBg: '#ffffff',
    cardBorder: 'rgba(0,0,0,0.05)',
    text: '#334155',
    textMuted: '#64748b',
    inputBg: '#f8fafc',
    inputBorder: '#e2e8f0',
    itemBg: '#f8fafc',
    itemHover: '#f1f5f9',
    completedBg: '#f0fdf4',
    statsBg: 'linear-gradient(135deg, #f0f9ff 0%, #f5f3ff 100%)',
    btnBg: 'rgba(255,255,255,0.1)',
  },
  dark: {
    name: '炫酷暗黑',
    primary: '#6c5ce7',
    primaryDark: '#5849c2',
    accent: '#00d2d3',
    danger: '#ff4757',
    warning: '#ffa502',
    success: '#2ed573',
    bg: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
    cardBg: 'rgba(30, 30, 46, 0.9)',
    cardBorder: 'rgba(255,255,255,0.05)',
    text: '#ffffff',
    textMuted: '#a4b0be',
    inputBg: 'rgba(20, 20, 35, 0.8)',
    inputBorder: 'rgba(108, 92, 231, 0.3)',
    itemBg: 'rgba(37, 37, 56, 0.6)',
    itemHover: 'rgba(45, 45, 70, 0.8)',
    completedBg: 'rgba(46, 213, 115, 0.08)',
    statsBg: 'linear-gradient(135deg, rgba(108, 92, 231, 0.2) 0%, rgba(0, 210, 211, 0.1) 100%)',
    btnBg: 'rgba(255, 255, 255, 0.1)',
  },
  ocean: {
    name: '海洋蓝',
    primary: '#0ea5e9',
    primaryDark: '#0284c7',
    accent: '#22d3ee',
    danger: '#f43f5e',
    warning: '#facc15',
    success: '#10b981',
    bg: 'linear-gradient(135deg, #0c1929 0%, #1e3a5f 50%, #0f172a 100%)',
    cardBg: 'rgba(15, 23, 42, 0.85)',
    cardBorder: 'rgba(14, 165, 233, 0.2)',
    text: '#e2e8f0',
    textMuted: '#94a3b8',
    inputBg: 'rgba(30, 58, 95, 0.5)',
    inputBorder: 'rgba(14, 165, 233, 0.3)',
    itemBg: 'rgba(30, 58, 95, 0.4)',
    itemHover: 'rgba(14, 165, 233, 0.15)',
    completedBg: 'rgba(16, 185, 129, 0.1)',
    statsBg: 'linear-gradient(135deg, rgba(14, 165, 233, 0.15) 0%, rgba(34, 211, 238, 0.1) 100%)',
    btnBg: 'rgba(14, 165, 233, 0.15)',
  },
  sunset: {
    name: '日落橙',
    primary: '#f97316',
    primaryDark: '#ea580c',
    accent: '#fbbf24',
    danger: '#dc2626',
    warning: '#fb923c',
    success: '#84cc16',
    bg: 'linear-gradient(135deg, #1a1a2e 0%, #4a1f1f 50%, #2d1b1b 100%)',
    cardBg: 'rgba(45, 27, 27, 0.9)',
    cardBorder: 'rgba(249, 115, 22, 0.2)',
    text: '#fef3c7',
    textMuted: '#d4a574',
    inputBg: 'rgba(74, 31, 31, 0.5)',
    inputBorder: 'rgba(249, 115, 22, 0.3)',
    itemBg: 'rgba(74, 31, 31, 0.5)',
    itemHover: 'rgba(249, 115, 22, 0.1)',
    completedBg: 'rgba(132, 204, 22, 0.1)',
    statsBg: 'linear-gradient(135deg, rgba(249, 115, 22, 0.15) 0%, rgba(251, 191, 36, 0.1) 100%)',
    btnBg: 'rgba(249, 115, 22, 0.15)',
  },
  forest: {
    name: '森林绿',
    primary: '#22c55e',
    primaryDark: '#16a34a',
    accent: '#34d399',
    danger: '#ef4444',
    warning: '#fbbf24',
    success: '#10b981',
    bg: 'linear-gradient(135deg, #052e16 0%, #14532d 50%, #0f172a 100%)',
    cardBg: 'rgba(20, 83, 45, 0.85)',
    cardBorder: 'rgba(34, 197, 94, 0.2)',
    text: '#dcfce7',
    textMuted: '#86efac',
    inputBg: 'rgba(34, 197, 94, 0.1)',
    inputBorder: 'rgba(34, 197, 94, 0.3)',
    itemBg: 'rgba(34, 197, 94, 0.1)',
    itemHover: 'rgba(52, 211, 153, 0.15)',
    completedBg: 'rgba(16, 185, 129, 0.15)',
    statsBg: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(52, 211, 238, 0.1) 100%)',
    btnBg: 'rgba(34, 197, 94, 0.15)',
  },
}

const defaultTags = ['工作', '学习', '生活', '健康', '其他']

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [deletedTodos, setDeletedTodos] = useState<DeletedTodo[]>([])
  const [inputValue, setInputValue] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [dueTime, setDueTime] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')
  const [repeat, setRepeat] = useState<RepeatType>('none')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editValue, setEditValue] = useState('')
  const [editingDescId, setEditingDescId] = useState<number | null>(null)
  const [editDescValue, setEditDescValue] = useState('')
  const [theme, setTheme] = useState<Theme>('dark')
  const [search, setSearch] = useState('')
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all')
  const [sortBy, setSortBy] = useState<SortBy>('created')
  const [showPomodoro, setShowPomodoro] = useState(false)
  const [pomodoroTime, setPomodoroTime] = useState(25 * 60)
  const [pomodoroActive, setPomodoroActive] = useState(false)
  const [pomodoroBreak, setPomodoroBreak] = useState(false)
  const [draggedId, setDraggedId] = useState<number | null>(null)
  const [showStats, setShowStats] = useState(false)
  const inputRef = useRef2<HTMLInputElement | null>(null)
  const pomodoroRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const t = themes[theme]

  useEffect(() => {
    const savedTodos = localStorage.getItem(STORAGE_KEY)
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos))
    }
    const savedDeleted = localStorage.getItem(DELETED_KEY)
    if (savedDeleted) {
      setDeletedTodos(JSON.parse(savedDeleted))
    }
    const savedTheme = localStorage.getItem(THEME_KEY) as Theme
    if (savedTheme && themes[savedTheme]) {
      setTheme(savedTheme)
    }
    document.getElementById('todoInput')?.focus()
  }, [])

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    if (editingId !== null) {
      const input = document.getElementById('editInput') as HTMLInputElement
      input?.focus()
    }
  }, [editingId])

  useEffect(() => {
    if (pomodoroActive) {
      pomodoroRef.current = setInterval(() => {
        setPomodoroTime(prev => {
          if (prev <= 1) {
            setPomodoroActive(false)
            setPomodoroBreak(!pomodoroBreak)
            return pomodoroBreak ? 25 * 60 : 5 * 60
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => {
      if (pomodoroRef.current) clearInterval(pomodoroRef.current)
    }
  }, [pomodoroActive, pomodoroBreak])

  const saveTodos = useCallback((newTodos: Todo[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newTodos))
  }, [])

  const saveDeleted = useCallback((newDeleted: DeletedTodo[]) => {
    localStorage.setItem(DELETED_KEY, JSON.stringify(newDeleted))
  }, [])

  const addTodo = () => {
    const text = inputValue.trim()
    if (!text) {
      inputRef.current?.focus()
      return
    }
    const dueDateTime = dueDate ? (dueTime ? `${dueDate}T${dueTime}` : `${dueDate}T23:59`) : undefined
    const newTodos = [...todos, {
      id: Date.now(),
      text,
      description,
      completed: false,
      priority,
      dueDate: dueDateTime,
      tags,
      subTasks: [],
      repeat,
      createdAt: Date.now(),
      timeSpent: 0,
      selected: false
    }]
    setTodos(newTodos)
    saveTodos(newTodos)
    setInputValue('')
    setDescription('')
    setPriority('medium')
    setDueDate('')
    setDueTime('')
    setTags([])
    setRepeat('none')
  }

  const toggleTodo = (id: number) => {
    const newTodos = todos.map(todo => {
      if (todo.id === id) {
        if (!todo.completed && todo.repeat !== 'none') {
          const nextDate = new Date(todo.dueDate || Date.now())
          switch (todo.repeat) {
            case 'daily': nextDate.setDate(nextDate.getDate() + 1); break
            case 'weekly': nextDate.setDate(nextDate.getDate() + 7); break
            case 'monthly': nextDate.setMonth(nextDate.getMonth() + 1); break
          }
          return { ...todo, completed: false, dueDate: nextDate.toISOString().slice(0, 16) }
        }
        return { ...todo, completed: !todo.completed }
      }
      return todo
    })
    setTodos(newTodos)
    saveTodos(newTodos)
  }

  const deleteTodo = (id: number) => {
    const todo = todos.find(t => t.id === id)
    if (todo) {
      const newDeleted = [...deletedTodos, { ...todo, deletedAt: Date.now() }]
      setDeletedTodos(newDeleted)
      saveDeleted(newDeleted)
    }
    const newTodos = todos.filter(todo => todo.id !== id)
    setTodos(newTodos)
    saveTodos(newTodos)
  }

  const undoDelete = () => {
    if (deletedTodos.length === 0) return
    const lastDeleted = deletedTodos[deletedTodos.length - 1]
    const { deletedAt, ...todo } = lastDeleted
    const newTodos = [...todos, todo]
    setTodos(newTodos)
    saveTodos(newTodos)
    setDeletedTodos(deletedTodos.slice(0, -1))
    saveDeleted(deletedTodos.slice(0, -1))
  }

  const startEdit = (id: number, text: string) => {
    setEditingId(id)
    setEditValue(text)
  }

  const saveEdit = () => {
    if (editingId === null) return
    const text = editValue.trim()
    if (!text) return
    const newTodos = todos.map(todo =>
      todo.id === editingId ? { ...todo, text } : todo
    )
    setTodos(newTodos)
    saveTodos(newTodos)
    setEditingId(null)
    setEditValue('')
  }

  const startEditDesc = (id: number, desc: string) => {
    setEditingDescId(id)
    setEditDescValue(desc)
  }

  const saveEditDesc = () => {
    if (editingDescId === null) return
    const newTodos = todos.map(todo =>
      todo.id === editingDescId ? { ...todo, description: editDescValue } : todo
    )
    setTodos(newTodos)
    saveTodos(newTodos)
    setEditingDescId(null)
    setEditDescValue('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditingDescId(null)
    setEditValue('')
    setEditDescValue('')
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      addTodo()
    }
  }

  const handleEditKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      saveEdit()
    } else if (e.key === 'Escape') {
      cancelEdit()
    }
  }

  const clearAll = () => {
    if (todos.length === 0) return
    if (window.confirm('确定要清空所有任务吗？此操作不可恢复！')) {
      setTodos([])
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  const clearCompleted = () => {
    const newTodos = todos.filter(todo => !todo.completed)
    setTodos(newTodos)
    saveTodos(newTodos)
  }

  const addSubTask = (todoId: number, text: string) => {
    if (!text.trim()) return
    const newTodos = todos.map(todo => {
      if (todo.id === todoId) {
        return {
          ...todo,
          subTasks: [...todo.subTasks, { id: Date.now(), text, completed: false }]
        }
      }
      return todo
    })
    setTodos(newTodos)
    saveTodos(newTodos)
  }

  const toggleSubTask = (todoId: number, subId: number) => {
    const newTodos = todos.map(todo => {
      if (todo.id === todoId) {
        return {
          ...todo,
          subTasks: todo.subTasks.map(st => st.id === subId ? { ...st, completed: !st.completed } : st)
        }
      }
      return todo
    })
    setTodos(newTodos)
    saveTodos(newTodos)
  }

  const deleteSubTask = (todoId: number, subId: number) => {
    const newTodos = todos.map(todo => {
      if (todo.id === todoId) {
        return {
          ...todo,
          subTasks: todo.subTasks.filter(st => st.id !== subId)
        }
      }
      return todo
    })
    setTodos(newTodos)
    saveTodos(newTodos)
  }

  const toggleTag = (tag: string) => {
    if (tags.includes(tag)) {
      setTags(tags.filter(t => t !== tag))
    } else {
      setTags([...tags, tag])
    }
  }

  const addCustomTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()])
      setNewTag('')
    }
  }

  const exportData = (format: 'json' | 'csv') => {
    let data: string
    let mimeType: string
    let filename: string

    if (format === 'json') {
      data = JSON.stringify(todos, null, 2)
      mimeType = 'application/json'
      filename = 'todos.json'
    } else {
      const headers = ['ID', '任务', '描述', '完成状态', '优先级', '截止日期', '标签', '创建时间']
      const rows = todos.map(t => [
        t.id,
        t.text,
        t.description,
        t.completed ? '是' : '否',
        t.priority,
        t.dueDate || '',
        (t.tags || []).join(';'),
        new Date(t.createdAt).toLocaleString()
      ])
      data = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
      mimeType = 'text/csv'
      filename = 'todos.csv'
    }

    const blob = new Blob([data], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const escapeHtml = (text: string): string => {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  }

  const getFilteredAndSortedTodos = useCallback(() => {
    let result = [...todos]

    if (search) {
      const s = search.toLowerCase()
      result = result.filter(t =>
        (t.text || '').toLowerCase().includes(s) ||
        (t.description || '').toLowerCase().includes(s) ||
        (t.tags || []).some(tag => (tag || '').toLowerCase().includes(s))
      )
    }

    if (filterPriority !== 'all') {
      result = result.filter(t => t.priority === filterPriority)
    }

    if (filterStatus === 'pending') {
      result = result.filter(t => !t.completed)
    } else if (filterStatus === 'completed') {
      result = result.filter(t => t.completed)
    }

    switch (sortBy) {
      case 'created':
        result.sort((a, b) => b.createdAt - a.createdAt)
        break
      case 'dueDate':
        result.sort((a, b) => {
          if (!a.dueDate) return 1
          if (!b.dueDate) return -1
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        })
        break
      case 'priority':
        const p = { high: 0, medium: 1, low: 2 }
        result.sort((a, b) => p[a.priority] - p[b.priority])
        break
      case 'name':
        result.sort((a, b) => a.text.localeCompare(b.text))
        break
    }

    return result
  }, [todos, search, filterPriority, filterStatus, sortBy])

  const filteredTodos = getFilteredAndSortedTodos()
  const pendingTodos = todos.filter(t => !t.completed)
  const completedTodos = todos.filter(t => t.completed)

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case 'high': return t.danger
      case 'medium': return t.warning
      case 'low': return t.success
    }
  }

  const getPriorityLabel = (p: Priority) => {
    switch (p) {
      case 'high': return '高'
      case 'medium': return '中'
      case 'low': return '低'
    }
  }

  const formatDueDate = (dateStr: string | undefined) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const month = date.getMonth() + 1
    const day = date.getDate()
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    return `${month}月${day}日 ${hours}:${minutes}`
  }

  const isOverdue = (dateStr: string | undefined) => {
    if (!dateStr) return false
    return new Date(dateStr) < new Date()
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const handleDragStart = (e: React.DragEvent, id: number) => {
    setDraggedId(id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent, targetId: number) => {
    e.preventDefault()
    if (draggedId === null || draggedId === targetId) return

    const draggedIndex = todos.findIndex(t => t.id === draggedId)
    const targetIndex = todos.findIndex(t => t.id === targetId)

    const newTodos = [...todos]
    const [dragged] = newTodos.splice(draggedIndex, 1)
    newTodos.splice(targetIndex, 0, dragged)

    setTodos(newTodos)
    saveTodos(newTodos)
    setDraggedId(null)
  }

  const getCompletionRate = () => {
    if (todos.length === 0) return 0
    return Math.round((completedTodos.length / todos.length) * 100)
  }

  return (
    <>
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        :root { --primary: ${t.primary}; --primary-dark: ${t.primaryDark}; --accent: ${t.accent}; --danger: ${t.danger}; --warning: ${t.warning}; --success: ${t.success}; --text: ${t.text}; --text-muted: ${t.textMuted}; }

        body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; background: ${t.bg}; min-height: 100vh; display: flex; justify-content: center; align-items: flex-start; padding: 40px 20px; transition: background 0.5s ease; }

        .theme-switcher { position: fixed; top: 20px; right: 20px; display: flex; gap: 8px; z-index: 100; }
        .theme-btn { width: 36px; height: 36px; border-radius: 50%; border: 3px solid transparent; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 2px 10px rgba(0,0,0,0.2); }
        .theme-btn:hover { transform: scale(1.1); }
        .theme-btn.active { border-color: ${t.accent}; box-shadow: 0 0 15px ${t.primary}40; }
        .theme-btn.white { background: linear-gradient(135deg, #fff 0%, #f0f0f0 100%); }
        .theme-btn.dark { background: linear-gradient(135deg, #1a1a2e 0%, #302b63 100%); }
        .theme-btn.ocean { background: linear-gradient(135deg, #0ea5e9 0%, #0f172a 100%); }
        .theme-btn.sunset { background: linear-gradient(135deg, #f97316 0%, #2d1b1b 100%); }
        .theme-btn.forest { background: linear-gradient(135deg, #22c55e 0%, #0f172a 100%); }

        .container { background: ${t.cardBg}; backdrop-filter: ${theme === 'dark' ? 'blur(20px)' : 'none'}; border-radius: 24px; box-shadow: 0 20px 60px rgba(0, 0, 0, ${theme === 'white' ? 0.1 : 0.5}); ${theme !== 'white' ? `box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px ${t.primary}20;` : ''} border: 1px solid ${t.cardBorder}; width: 100%; max-width: 600px; padding: 28px; transition: all 0.3s ease; max-height: 90vh; overflow-y: auto; }

        h1 { color: ${t.text}; text-align: center; margin-bottom: 20px; font-size: 24px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 10px; transition: color 0.3s ease; }
        ${theme !== 'white' ? `h1 { text-shadow: 0 0 20px ${t.primary}60; }` : ''}
        h1 .icon { font-size: 28px; ${theme !== 'white' ? `animation: bounce 2s ease-in-out infinite;` : ''} }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        .header-btns { display: flex; gap: 8px; justify-content: center; margin-bottom: 16px; flex-wrap: wrap; }
        .header-btn { padding: 8px 14px; background: ${t.btnBg}; color: ${t.textMuted}; border: 1px solid ${t.cardBorder}; border-radius: 10px; font-size: 12px; cursor: pointer; transition: all 0.3s ease; }
        .header-btn:hover { background: ${theme === 'white' ? '#f1f5f9' : 'rgba(255,255,255,0.15)'}; color: ${t.text}; }
        .header-btn.active { background: ${t.primary}; color: white; border-color: ${t.primary}; }

        .search-bar { display: flex; gap: 8px; margin-bottom: 16px; }
        .search-bar input { flex: 1; padding: 10px 14px; border: 2px solid ${t.inputBorder}; border-radius: 10px; font-size: 14px; outline: none; background: ${t.inputBg}; color: ${t.text}; }
        .search-bar input::placeholder { color: ${t.textMuted}; }
        .search-bar input:focus { border-color: ${t.primary}; }

        .filter-bar { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; align-items: center; }
        .filter-bar select { padding: 8px 12px; border: 2px solid ${t.inputBorder}; border-radius: 8px; font-size: 13px; outline: none; background: ${t.inputBg}; color: ${t.text}; cursor: pointer; }

        .input-card { background: ${theme === 'white' ? '#f8fafc' : 'rgba(37, 37, 56, 0.8)'}; border-radius: 16px; padding: 20px; margin-bottom: 20px; border: 1px solid ${t.cardBorder}; animation: fadeIn 0.4s ease-out; }
        
        .input-row { display: flex; gap: 10px; margin-bottom: 12px; }
        .input-row input { flex: 1; padding: 12px 14px; border: 2px solid ${t.inputBorder}; border-radius: 12px; font-size: 14px; outline: none; background: ${t.inputBg}; color: ${t.text}; }
        .input-row input:focus { border-color: ${t.primary}; }
        .input-row input::placeholder { color: ${t.textMuted}; }
        
        .input-row textarea { flex: 1; padding: 10px 14px; border: 2px solid ${t.inputBorder}; border-radius: 12px; font-size: 13px; outline: none; background: ${t.inputBg}; color: ${t.text}; resize: none; min-height: 60px; }
        .input-row textarea:focus { border-color: ${t.primary}; }

        .input-row .add-btn { padding: 12px 20px; background: linear-gradient(135deg, ${t.primary} 0%, ${t.primaryDark} 100%); color: white; border: none; border-radius: 12px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.3s ease; white-space: nowrap; }
        .input-row .add-btn:hover { transform: translateY(-2px); }

        .options-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
        .options-row select, .options-row input { padding: 8px 12px; border: 2px solid ${t.inputBorder}; border-radius: 8px; font-size: 12px; outline: none; background: ${t.inputBg}; color: ${t.text}; cursor: pointer; }
        .options-row select option { background: ${t.cardBg}; }
        
        .tags-input { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-top: 8px; }
        .tag-chip { padding: 4px 10px; background: ${t.primary}30; color: ${t.text}; border-radius: 20px; font-size: 12px; cursor: pointer; transition: all 0.2s; }
        .tag-chip.selected { background: ${t.primary}; color: white; }
        .tag-chip:hover { background: ${t.primary}50; }
        .tag-input { padding: 4px 8px; border: 1px solid ${t.inputBorder}; border-radius: 20px; font-size: 12px; background: ${t.inputBg}; color: ${t.text}; width: 80px; }

        .stats-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; padding: 14px 18px; background: ${t.statsBg}; border-radius: 14px; border: 1px solid ${t.cardBorder}; flex-wrap: wrap; gap: 10px; }
        .stats { display: flex; gap: 24px; }
        .stat-item { text-align: center; }
        .stat-number { font-size: 24px; font-weight: 800; ${theme === 'white' ? `color: #1e40af;` : `background: linear-gradient(135deg, ${t.text} 0%, ${t.accent} 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;`} }
        .stat-label { font-size: 11px; color: ${t.textMuted}; text-transform: uppercase; letter-spacing: 0.5px; }
        
        .action-btns { display: flex; gap: 6px; flex-wrap: wrap; }
        .action-btns .clear-btn { padding: 6px 12px; background: ${t.btnBg}; color: ${t.textMuted}; border: 1px solid ${t.cardBorder}; border-radius: 8px; font-size: 11px; cursor: pointer; transition: all 0.2s; }
        .action-btns .clear-btn:hover { background: ${theme === 'white' ? '#f1f5f9' : 'rgba(255,255,255,0.15)'}; color: ${t.text}; }
        .action-btns .clear-btn.danger { background: ${theme === 'white' ? '#fee2e2' : 'rgba(255, 71, 87, 0.15)'}; color: ${t.danger}; }
        .action-btns .clear-btn.danger:hover { background: ${theme === 'white' ? '#fecaca' : 'rgba(255, 71, 87, 0.25)'}; }

        .batch-actions { display: flex; gap: 6px; margin-bottom: 12px; }
        .batch-actions button { padding: 6px 12px; background: ${t.primary}20; color: ${t.primary}; border: 1px solid ${t.primary}30; border-radius: 8px; font-size: 12px; cursor: pointer; }

        .todo-list { list-style: none; }
        .todo-item { display: flex; align-items: flex-start; padding: 14px 16px; background: ${t.itemBg}; border-radius: 14px; margin-bottom: 10px; transition: all 0.3s ease; gap: 12px; border: 1px solid ${t.cardBorder}; animation: fadeIn 0.3s ease-out; cursor: grab; }
        .todo-item:hover { background: ${t.itemHover}; ${theme !== 'white' ? `transform: translateX(4px);` : ''} }
        .todo-item.dragging { opacity: 0.5; transform: scale(0.98); }
        .todo-item.completed { background: ${t.completedBg}; border-color: ${t.success}30; }
        .todo-item.completed .todo-text { text-decoration: line-through; color: ${t.textMuted}; }

        .todo-left { display: flex; align-items: center; gap: 10px; }
        .priority-tag { padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; color: white; min-width: 26px; text-align: center; }
        
        .checkbox { width: 20px; height: 20px; cursor: pointer; accent-color: ${t.success}; }

        .todo-content { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
        .todo-text { font-size: 14px; color: ${t.text}; word-break: break-all; }
        .todo-desc { font-size: 12px; color: ${t.textMuted}; margin-top: 2px; }
        
        .todo-meta { display: flex; gap: 10px; flex-wrap: wrap; font-size: 11px; color: ${t.textMuted}; margin-top: 4px; }
        .due-date { display: flex; align-items: center; gap: 4px; }
        .due-date.overdue { color: ${t.danger}; font-weight: 600; }
        
        .todo-tags { display: flex; gap: 4px; flex-wrap: wrap; }
        .todo-tag { padding: 2px 8px; background: ${t.primary}20; color: ${t.primary}; border-radius: 12px; font-size: 10px; }

        .sub-tasks { margin-top: 8px; padding-left: 12px; border-left: 2px solid ${t.cardBorder}; }
        .sub-task { display: flex; align-items: center; gap: 8px; padding: 6px 0; font-size: 13px; color: ${t.textMuted}; }
        .sub-task.completed { text-decoration: line-through; }
        .sub-task input { width: 14px; height: 14px; accent-color: ${t.success}; }
        .sub-task-delete { cursor: pointer; opacity: 0.5; font-size: 12px; }
        .sub-task-delete:hover { opacity: 1; }

        .add-subtask { display: flex; gap: 6px; margin-top: 8px; }
        .add-subtask input { flex: 1; padding: 6px 10px; border: 1px solid ${t.inputBorder}; border-radius: 6px; font-size: 12px; background: ${t.inputBg}; color: ${t.text}; }
        .add-subtask button { padding: 6px 10px; background: ${t.primary}20; color: ${t.primary}; border: none; border-radius: 6px; font-size: 12px; cursor: pointer; }

        .todo-actions { display: flex; gap: 4px; }
        .todo-actions button { padding: 6px 10px; border: none; border-radius: 8px; font-size: 12px; cursor: pointer; transition: all 0.2s; }
        .todo-actions .edit-btn { background: ${theme === 'white' ? '#e0f2fe' : `${t.accent}20`}; color: ${t.accent}; }
        .todo-actions .delete-btn { background: ${theme === 'white' ? '#fee2e2' : `${t.danger}15`}; color: ${t.danger}; }
        .todo-actions button:hover { transform: scale(1.05); }

        .empty-state { text-align: center; color: ${t.textMuted}; padding: 48px 20px; background: ${theme === 'white' ? '#f8fafc' : 'rgba(37, 37, 56, 0.4)'}; border-radius: 16px; border: 1px dashed ${t.cardBorder}; }
        .empty-state .icon { font-size: 56px; margin-bottom: 16px; ${theme !== 'white' ? `animation: float 3s ease-in-out infinite;` : ''} }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .empty-state p { font-size: 14px; margin-bottom: 6px; }
        .empty-state .hint { font-size: 12px; color: ${t.textMuted}; opacity: 0.7; }

        .pomodoro-modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .pomodoro-card { background: ${t.cardBg}; padding: 40px; border-radius: 24px; text-align: center; border: 1px solid ${t.cardBorder}; }
        .pomodoro-time { font-size: 72px; font-weight: 700; color: ${t.text}; margin: 20px 0; font-family: monospace; }
        .pomodoro-btns { display: flex; gap: 12px; justify-content: center; }
        .pomodoro-btns button { padding: 12px 24px; border: none; border-radius: 12px; font-size: 16px; font-weight: 600; cursor: pointer; }
        .pomodoro-btns .start { background: ${t.success}; color: white; }
        .pomodoro-btns .break { background: ${t.warning}; color: white; }

        .stats-modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .stats-card { background: ${t.cardBg}; padding: 30px; border-radius: 20px; border: 1px solid ${t.cardBorder}; max-width: 400px; width: 90%; }
        .stats-card h2 { color: ${t.text}; margin-bottom: 20px; text-align: center; }
        .progress-ring { width: 150px; height: 150px; margin: 0 auto 20px; }
        .progress-text { font-size: 32px; font-weight: 700; color: ${t.text}; text-align: center; }

        @media (max-width: 560px) {
          body { padding: 20px 12px; }
          .theme-switcher { top: 10px; right: 10px; }
          .container { padding: 20px 16px; max-height: 95vh; }
          h1 { font-size: 20px; }
          .input-row { flex-direction: column; }
          .input-row .add-btn { width: 100%; }
          .stats-bar { flex-direction: column; text-align: center; }
          .stats { justify-content: center; }
          .todo-item { flex-wrap: wrap; }
          .todo-actions { width: 100%; justify-content: flex-end; margin-top: 8px; }
        }
      `}</style>
      
      <div className="theme-switcher">
        {(Object.keys(themes) as Theme[]).map((key) => (
          <button key={key} className={`theme-btn ${key} ${theme === key ? 'active' : ''}`} onClick={() => setTheme(key)} title={themes[key].name} />
        ))}
      </div>

      <div className="container">
        <h1><span className="icon">✨</span>我的待办清单</h1>

        <div className="header-btns">
          <button className={`header-btn ${showPomodoro ? 'active' : ''}`} onClick={() => setShowPomodoro(!showPomodoro)}>🍅 番茄钟</button>
          <button className={`header-btn ${showStats ? 'active' : ''}`} onClick={() => setShowStats(!showStats)}>📊 统计</button>
          <button className="header-btn" onClick={() => exportData('json')}>📥 导出JSON</button>
          <button className="header-btn" onClick={() => exportData('csv')}>📥 导出CSV</button>
          {deletedTodos.length > 0 && <button className="header-btn" onClick={undoDelete}>↩️ 撤销删除</button>}
        </div>

        <div className="search-bar">
          <input type="text" placeholder="🔍 搜索任务..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="filter-bar">
          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value as Priority | 'all')}>
            <option value="all">全部优先级</option>
            <option value="high">🔴 高</option>
            <option value="medium">🟡 中</option>
            <option value="low">🟢 低</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as 'all' | 'pending' | 'completed')}>
            <option value="all">全部状态</option>
            <option value="pending">未完成</option>
            <option value="completed">已完成</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)}>
            <option value="created">按创建时间</option>
            <option value="dueDate">按截止日期</option>
            <option value="priority">按优先级</option>
            <option value="name">按名称</option>
          </select>
        </div>

        <div className="input-card">
          <div className="input-row">
            <input ref={(el) => { inputRef.current = el }} type="text" id="todoInput" placeholder="添加新任务..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={handleKeyDown} />
            <button className="add-btn" onClick={addTodo}>➕ 添加</button>
          </div>
          <div className="input-row">
            <textarea placeholder="添加描述（可选）..." value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="options-row">
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              <option value="high">🔴 高</option>
              <option value="medium">🟡 中</option>
              <option value="low">🟢 低</option>
            </select>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            <input type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} />
            <select value={repeat} onChange={(e) => setRepeat(e.target.value as RepeatType)}>
              <option value="none">不重复</option>
              <option value="daily">每天</option>
              <option value="weekly">每周</option>
              <option value="monthly">每月</option>
            </select>
          </div>
          <div className="tags-input">
            {defaultTags.map(tag => (
              <span key={tag} className={`tag-chip ${tags.includes(tag) ? 'selected' : ''}`} onClick={() => toggleTag(tag)}>{tag}</span>
            ))}
            <input type="text" className="tag-input" placeholder="+自定义" value={newTag} onChange={(e) => setNewTag(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addCustomTag()} />
          </div>
        </div>

        <div className="stats-bar">
          <div className="stats">
            <div className="stat-item">
              <div className="stat-number">{pendingTodos.length}</div>
              <div className="stat-label">待完成</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">{completedTodos.length}</div>
              <div className="stat-label">已完成</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">{todos.length}</div>
              <div className="stat-label">总计</div>
            </div>
          </div>
          <div className="action-btns">
            {completedTodos.length > 0 && <button className="clear-btn" onClick={clearCompleted}>清空已完成</button>}
            {todos.length > 0 && <button className="clear-btn danger" onClick={clearAll}>全部清空</button>}
          </div>
        </div>

        <ul className="todo-list">
          {filteredTodos.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🌙</div>
              <p>{search ? '没有找到匹配的任务' : '还没有任何任务'}</p>
              <p className="hint">{search ? '试试其他关键词' : '在上方输入任务并点击添加开始吧！'}</p>
            </div>
          ) : (
            filteredTodos.map(todo => (
              <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''} ${draggedId === todo.id ? 'dragging' : ''}`}
                  draggable onDragStart={(e) => handleDragStart(e, todo.id)} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, todo.id)}>
                <div className="todo-left">
                  <span className="priority-tag" style={{ background: getPriorityColor(todo.priority) }}>{getPriorityLabel(todo.priority)}</span>
                  <input type="checkbox" className="checkbox" checked={todo.completed} onChange={() => toggleTodo(todo.id)} />
                </div>
                <div className="todo-content">
                  {editingId === todo.id ? (
                    <input type="text" value={editValue} onChange={(e) => setEditValue(e.target.value)} onKeyDown={handleEditKeyDown} onBlur={saveEdit} autoFocus />
                  ) : (
                    <span className="todo-text" dangerouslySetInnerHTML={{ __html: escapeHtml(todo.text) }} />
                  )}
                  {editingDescId === todo.id ? (
                    <input type="text" value={editDescValue} onChange={(e) => setEditDescValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveEditDesc()} onBlur={saveEditDesc} />
                  ) : todo.description ? (
                    <span className="todo-desc" onClick={() => startEditDesc(todo.id, todo.description)}>{todo.description}</span>
                  ) : null}
                  <div className="todo-meta">
                    {todo.dueDate && (
                      <span className={`due-date ${isOverdue(todo.dueDate) && !todo.completed ? 'overdue' : ''}`}>📅 {formatDueDate(todo.dueDate)}</span>
                    )}
                    {todo.repeat !== 'none' && <span>🔄 {todo.repeat}</span>}
                    <div className="todo-tags">{(todo.tags || []).map(tag => <span key={tag} className="todo-tag">{tag}</span>)}</div>
                  </div>
                  {(todo.subTasks || []).length > 0 && (
                    <div className="sub-tasks">
                      {(todo.subTasks || []).map(st => (
                        <div key={st.id} className={`sub-task ${st.completed ? 'completed' : ''}`}>
                          <input type="checkbox" checked={st.completed} onChange={() => toggleSubTask(todo.id, st.id)} />
                          <span>{st.text}</span>
                          <span className="sub-task-delete" onClick={() => deleteSubTask(todo.id, st.id)}>✕</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="add-subtask">
                    <input type="text" placeholder="+ 添加子任务" onKeyDown={(e) => { if (e.key === 'Enter') { addSubTask(todo.id, (e.target as HTMLInputElement).value); (e.target as HTMLInputElement).value = '' } }} />
                  </div>
                </div>
                <div className="todo-actions">
                  {editingId === todo.id ? (
                    <button className="edit-btn" onClick={saveEdit}>✓</button>
                  ) : (
                    <button className="edit-btn" onClick={() => startEdit(todo.id, todo.text)}>✏️</button>
                  )}
                  <button className="delete-btn" onClick={() => deleteTodo(todo.id)}>🗑️</button>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      {showPomodoro && (
        <div className="pomodoro-modal" onClick={() => setShowPomodoro(false)}>
          <div className="pomodoro-card" onClick={e => e.stopPropagation()}>
            <h2>{pomodoroBreak ? '☕ 休息时间' : '🍅 专注时间'}</h2>
            <div className="pomodoro-time">{formatTime(pomodoroTime)}</div>
            <div className="pomodoro-btns">
              <button className="start" onClick={() => setPomodoroActive(!pomodoroActive)}>{pomodoroActive ? '⏸️ 暂停' : '▶️ 开始'}</button>
              <button className="break" onClick={() => { setPomodoroTime(pomodoroBreak ? 25 * 60 : 5 * 60); setPomodoroBreak(!pomodoroBreak) }}>🔄 重置</button>
            </div>
          </div>
        </div>
      )}

      {showStats && (
        <div className="stats-modal" onClick={() => setShowStats(false)}>
          <div className="stats-card" onClick={e => e.stopPropagation()}>
            <h2>📊 任务统计</h2>
            <svg className="progress-ring" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke={t.cardBorder} strokeWidth="8" />
              <circle cx="50" cy="50" r="40" fill="none" stroke={t.success} strokeWidth="8" strokeDasharray={`${getCompletionRate() * 2.51} 251`} strokeLinecap="round" transform="rotate(-90 50 50)" />
            </svg>
            <div className="progress-text">{getCompletionRate()}%</div>
            <p style={{ textAlign: 'center', color: t.textMuted }}>已完成 {completedTodos.length} / {todos.length} 个任务</p>
          </div>
        </div>
      )}
    </>
  )
}

export default App
