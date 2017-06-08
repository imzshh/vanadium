const ProblemResolveIssueState = {
    /// <summary>
    /// 正在提出
    /// </summary>
    Raising : 1,

    /// <summary>
    /// 正在分配
    /// </summary>
    Distributing : 2,

    /// <summary>
    /// 正在分析
    /// </summary>
    Analyzing : 3,

    /// <summary>
    /// 正在解决
    /// </summary>
    Solving : 4,

    /// <summary>
    /// 正在验证
    /// </summary>
    Verifying : 5,

    /// <summary>
    /// 已解决
    /// </summary>
    Resolved : 6,

    /// <summary>
    /// 已归档
    /// </summary>
    Archived : 7,

    /// <summary>
    /// 已取消
    /// </summary>
    Canceled : 8,
};

export default ProblemResolveIssueState;