import { useMemo, useState } from 'react'
import './App.css'

const STATUS_META = {
  planning: { label: '规划中', className: 'status-planning' },
  active: { label: '进行中', className: 'status-active' },
  blocked: { label: '阻塞', className: 'status-blocked' },
  done: { label: '已完成', className: 'status-done' },
}

const STATUS_FLOW = ['planning', 'active', 'blocked', 'done']

const INITIAL_PROJECTS = [
  { id: 1, name: '供应链协同平台', owner: '王琳', status: 'active', progress: 72, budget: 180, updatedAt: '2026-03-05' },
  { id: 2, name: '移动端体验升级', owner: '陈晨', status: 'planning', progress: 24, budget: 95, updatedAt: '2026-03-02' },
  { id: 3, name: '营销自动化中台', owner: '赵一凡', status: 'blocked', progress: 46, budget: 150, updatedAt: '2026-03-04' },
  { id: 4, name: '成本核算系统改造', owner: '李青', status: 'done', progress: 100, budget: 120, updatedAt: '2026-03-01' },
  { id: 5, name: 'BI 看板治理', owner: '刘沫', status: 'active', progress: 61, budget: 88, updatedAt: '2026-03-06' },
]

function sortProjects(list, sortBy) {
  const result = [...list]

  switch (sortBy) {
    case 'progressDesc':
      return result.sort((a, b) => b.progress - a.progress)
    case 'budgetDesc':
      return result.sort((a, b) => b.budget - a.budget)
    case 'updatedDesc':
    default:
      return result.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  }
}

function App() {
  const [projects, setProjects] = useState(INITIAL_PROJECTS)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState('all')
  const [sortBy, setSortBy] = useState('updatedDesc')

  const filteredProjects = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase()

    const filtered = projects.filter((project) => {
      const matchKeyword =
        normalizedKeyword.length === 0 ||
        project.name.toLowerCase().includes(normalizedKeyword) ||
        project.owner.toLowerCase().includes(normalizedKeyword)
      const matchStatus = status === 'all' || project.status === status
      return matchKeyword && matchStatus
    })

    return sortProjects(filtered, sortBy)
  }, [projects, keyword, status, sortBy])

  const stats = useMemo(() => {
    const total = filteredProjects.length
    const activeCount = filteredProjects.filter((item) => item.status === 'active').length
    const blockedCount = filteredProjects.filter((item) => item.status === 'blocked').length
    const avgProgress = total
      ? Math.round(filteredProjects.reduce((sum, item) => sum + item.progress, 0) / total)
      : 0

    return [
      { title: '项目总数', value: total },
      { title: '进行中', value: activeCount },
      { title: '阻塞项目', value: blockedCount },
      { title: '平均进度', value: `${avgProgress}%` },
    ]
  }, [filteredProjects])

  const resetFilters = () => {
    setKeyword('')
    setStatus('all')
    setSortBy('updatedDesc')
  }

  const addProject = () => {
    const nameInput = window.prompt('请输入项目名称')
    const name = nameInput?.trim()
    if (!name) return

    const ownerInput = window.prompt('请输入负责人', '未指定')
    const owner = ownerInput?.trim() || '未指定'

    const newProject = {
      id: Date.now(),
      name,
      owner,
      status: 'planning',
      progress: 0,
      budget: 0,
      updatedAt: new Date().toISOString().slice(0, 10),
    }

    setProjects((prev) => [newProject, ...prev])
  }

  const toggleStatus = (id) => {
    setProjects((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item

        const currentIndex = STATUS_FLOW.indexOf(item.status)
        const nextStatus = STATUS_FLOW[(currentIndex + 1) % STATUS_FLOW.length]

        return {
          ...item,
          status: nextStatus,
          updatedAt: new Date().toISOString().slice(0, 10),
        }
      }),
    )
  }

  const deleteProject = (id) => {
    const target = projects.find((item) => item.id === id)
    if (!target) return

    const confirmed = window.confirm(`确认删除项目「${target.name}」吗？`)
    if (!confirmed) return

    setProjects((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1>项目管理</h1>
          <p>统一管理项目进度、负责人、状态与预算。</p>
        </div>
        <button className="btn btn-primary" onClick={addProject}>
          + 新建项目
        </button>
      </div>

      <section className="stats">
        {stats.map((item) => (
          <article className="card" key={item.title}>
            <p className="stat-title">{item.title}</p>
            <p className="stat-value">{item.value}</p>
          </article>
        ))}
      </section>

      <section className="filters">
        <input
          type="text"
          placeholder="搜索项目名称或负责人..."
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">全部状态</option>
          <option value="planning">规划中</option>
          <option value="active">进行中</option>
          <option value="blocked">阻塞</option>
          <option value="done">已完成</option>
        </select>
        <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
          <option value="updatedDesc">最近更新优先</option>
          <option value="progressDesc">进度由高到低</option>
          <option value="budgetDesc">预算由高到低</option>
        </select>
        <button className="btn" onClick={resetFilters}>
          重置筛选
        </button>
      </section>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>项目名称</th>
              <th>负责人</th>
              <th>状态</th>
              <th>进度</th>
              <th>预算（万元）</th>
              <th>更新时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredProjects.length === 0 ? (
              <tr>
                <td className="empty" colSpan={7}>
                  没有匹配的项目
                </td>
              </tr>
            ) : (
              filteredProjects.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.owner}</td>
                  <td>
                    <span className={`badge ${STATUS_META[item.status].className}`}>
                      {STATUS_META[item.status].label}
                    </span>
                  </td>
                  <td>
                    <div className="progress-wrap">
                      <div className="progress-track">
                        <div className="progress-bar" style={{ width: `${item.progress}%` }} />
                      </div>
                      <span>{item.progress}%</span>
                    </div>
                  </td>
                  <td>{item.budget}</td>
                  <td>{item.updatedAt}</td>
                  <td>
                    <div className="actions">
                      <button className="btn-text" onClick={() => toggleStatus(item.id)}>
                        切换状态
                      </button>
                      <button className="btn-text btn-danger" onClick={() => deleteProject(item.id)}>
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default App
