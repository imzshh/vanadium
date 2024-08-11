/**
 * Created by jianglei on 2019/7/2.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Table, DatePicker, Select, Row, Col } from 'antd';
import * as outputApi from '../apis/outputApi';
import * as plantApi from '../apis/plantApi';
import moment from 'moment';
import OutputLogModal from '../components/OutputLogModal';

class OutputTaskManagementPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            tasks: [],
            plants: [],
            pagination: {
                current: 1,
                pageSize: 10,
            },
            plantId: -1,
            state: -1,
            lastExecutedAt: '',
            logVisibleModel: false,
            taskSelectId: -1,
            modalRandom: 0,
        };
    }

    componentWillMount() {
        this.handleListTasks({
            PageNum: this.state.pagination.current,
            PageSize: this.state.pagination.pageSize,
        });
        this.handleListPlants();
    }

    handleTableChange(pagination, filters, sorter) {
        let pager = this.state.pagination;
        pager.current = pagination.current;
        this.setState({
            pagination: pager,
        });

        this.handleListTasks({
            PageNum: pager.current,
            PageSize: pager.pageSize,
        });
        this.handleListPlants();
    }

    render() {
        const { lang, appState } = this.props;
        const { tasks, plants } = this.state;
        console.log(tasks);
        const columns = [
            {
                title: `${lang.plant}`,
                dataIndex: 'plantName',
                key: 'plantName',
            },
            {
                title: `${lang.outputTarget}`,
                dataIndex: 'targetAddress',
                key: 'targetAddress',
            },
            {
                title: `${lang.outputObject}`,
                dataIndex: 'sourceName',
                key: 'sourceName',
            },
            {
                title: `${lang.timeOfPlan}`,
                dataIndex: 'scheduleTime',
                key: 'scheduleTime',
                render: (text, record, index) => {
                    return moment(text).format('YYYY-MM-DD HH:mm:ss');
                },
            },
            {
                title: `${lang.timesOfExcute}`,
                dataIndex: 'executeTimes',
                key: 'executeTimes',
            },
            {
                title: `${lang.lastExecutedAt}`,
                dataIndex: 'lastExecutedAt',
                key: 'lastExecutedAt',
            },
            {
                title: `${lang.state}`,
                dataIndex: 'state',
                key: 'state',
                render: (text, record, index) => {
                    switch (text) {
                        case 0:
                            return lang.pending;
                        case 1:
                            return lang.processing;
                        case 2:
                            return lang.success;
                        case 3:
                            return lang.failed;
                    }
                },
            },
            {
                title: `${lang.operation}`,
                key: 'operation',
                render: (text, record) => (
                    <span>
                        <a href="javascript:;" onClick={this.handleShowLog.bind([this, record['id']])}>
                            {lang.viewLog}
                        </a>
                        &nbsp;&nbsp;
                        {record['state'] == 3 ? (
                            <a href="javascript:;" onClick={this.handleReExcute.bind([this, record['id']])}>
                                {lang.excuteAgain}
                            </a>
                        ) : (
                            ''
                        )}
                    </span>
                ),
            },
        ];

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'ouputTaskManagment', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div>
                <div style={{ padding: '5px' }}>
                    <Select defaultValue="-1" style={{ width: 120, float: 'left' }} onChange={this.handleTargetSelectChange.bind(this)}>
                        <Option value="-1">{lang.allPlants}</Option>
                        {plants.map((d) => (
                            <Option key={d.id}>{d.name}</Option>
                        ))}
                    </Select>
                    <Select defaultValue="-1" style={{ width: 120 }} onChange={this.handleStateSelectChange.bind(this)}>
                        <Option value="-1">{lang.allState}</Option>
                        <Option value="0">{lang.pending}</Option>
                        <Option value="1">{lang.processing}</Option>
                        <Option value="2">{lang.success}</Option>
                        <Option value="3">{lang.failed}</Option>
                    </Select>
                    <DatePicker style={{ width: 120 }} onChange={this.handleLastExecutedAtChange.bind(this)} value={this.state.lastExecutedAt} />
                </div>
                <div>
                    <Table
                        dataSource={tasks.list}
                        columns={columns}
                        pagination={this.state.pagination}
                        loading={this.state.loading}
                        onChange={this.handleTableChange.bind(this)}
                    />
                </div>
                <OutputLogModal visible={this.state.logVisibleModel} taskId={this.state.taskSelectId} modalRandom={this.state.modalRandom}></OutputLogModal>
            </div>
        );
    }

    handleShowLog() {
        const randomValue = Math.random();
        this[0].setState({
            logVisibleModel: true,
            taskSelectId: this[1],
            modalRandom: randomValue,
        });
    }

    handleReExcute() {
        outputApi.TaskStart(this[1]);
    }

    handleListTasks(options) {
        outputApi.ListTasks(options).then((data) => {
            let pager = this.state.pagination;
            pager.pageSize = options.PageSize;
            pager.current = options.PageNum;
            pager.total = data.body.taskModels.totalCount;
            this.setState({
                loading: false,
                tasks: data.body.taskModels,
                pagination: pager,
            });
        });
    }

    handleListPlants() {
        plantApi.listPlants().then((data) => {
            this.setState({ plants: data.body.plants });
        });
    }

    handleTargetSelectChange(value) {
        let option = {};
        option.pageNum = this.state.pagination.current;
        option.pageSize = this.state.pagination.pageSize;
        if (this.state.state > -1) {
            option.state = this.state.state;
        } else if (value > -1) {
            option.plantId = value;
        } else if (this.state.lastExecutedAt != '') {
            option.lastExecutedAt = this.state.lastExecutedAt.format('YYYY-MM-DD');
        }
        console.log(value);
        console.log(option);
        this.handleListTasks(option);
    }

    handleStateSelectChange(value) {
        let option = {};
        option.pageNum = this.state.pagination.current;
        option.pageSize = this.state.pagination.pageSize;
        if (this.state.plantId > -1) {
            option.plantId = this.state.plantId;
        } else if (value > -1) {
            option.state = value;
        } else if (lastExecutedAt != '') {
            option.lastExecutedAt = this.state.lastExecutedAt.format('YYYY-MM-DD');
        }
        this.handleListTasks(option);
    }

    handleLastExecutedAtChange(value) {
        this.setState({ lastExecutedAt: value });

        let option = {};
        option.pageNum = this.state.pagination.current;
        option.pageSize = this.state.pagination.pageSize;
        if (value > -1) {
            option.lastExecutedAt = value.format('YYYY-MM-DD');
        } else if (this.state.plantId > -1) {
            option.plantId = this.state.plantId;
        } else if (this.state.state > -1) {
            option.state = this.state.state;
        }
        this.handleListTasks(option);
    }
}

OutputTaskManagementPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: OutputTaskManagementPage,
    stateProps: ['appState', 'lang'],
    actionProps: ['setError'],
});
