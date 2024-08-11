import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import LoadingControl from 'LoadingControl';
import { Menu, message, Modal, Table } from 'antd';

import * as reportApi from '../apis/reportApi';

class ReportsInGroupModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedKeys: [],
            partId: '',
            isReportsLoading: false,
            reports: null,
        };
    }

    render() {
        const { options, title, visible, lang, parts, projectId } = this.props;
        const { selectedKeys, partId, reports, isReportsLoading } = this.state;

        const columns = [
            {
                title: lang.report,
                dataIndex: 'name',
            },
        ];

        let reportList = [];
        reports &&
            reports.forEach((item) => {
                reportList.push({
                    key: item.id,
                    name: item.name,
                });
            });

        const rowSelection = {
            type: 'radio',
            selectedRowKeys: selectedKeys,
            onChange: this.handleSelectReports.bind(this),
        };

        return (
            <ModalControl
                visible={visible}
                title={lang.selectReport}
                onOk={this.handleSureSelectReport.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <div className="v-reportsInGroup-modal clearfix">
                    <div className="v-reportsInGroup-modal-nav">
                        <div className="v-reportsInGroup-modal-title">{lang.part}</div>
                        <div className="v-reportsInGroup-modal-nav-items">
                            <Menu selectedKeys={[partId]} onClick={this.handleSelectPart.bind(this)}>
                                {parts &&
                                    parts.map((part) => {
                                        if (part.get('projectId') == projectId) {
                                            return <Menu.Item key={part.get('id')}>{part.get('name')}</Menu.Item>;
                                        }
                                        return [];
                                    })}
                            </Menu>
                        </div>
                    </div>
                    <div className="v-reportsInGroup-modal-table">
                        <Table
                            rowSelection={rowSelection}
                            columns={columns}
                            dataSource={reportList}
                            size="small"
                            locale={{ emptyText: '' }}
                            bodyStyle={{ height: 355 }}
                            loading={isReportsLoading}
                        />
                    </div>
                </div>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    shouldComponentUpdate(nextProps, nextState) {
        return (
            this.props.visible != nextProps.visible ||
            this.props.lang != nextProps.lang ||
            this.state.reports != nextState.reports ||
            this.state.partId != nextState.partId ||
            this.state.isReportsLoading != nextState.isReportsLoading ||
            this.state.selectedKeys != nextState.selectedKeys
        );
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSelectPart(e) {
        this.setState(
            {
                partId: e.key,
            },
            () => {
                this.getReportTemplates(e.key);
            },
        );
    }

    handleSelectReports(selectedRowKeys, selectedRows) {
        this.setState({
            selectedKeys: selectedRowKeys,
        });
    }

    handleSureSelectReport() {
        const { onSure } = this.props;
        const { selectedKeys } = this.state;
        onSure && onSure(selectedKeys);
    }

    handleCancelModal() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }

    getReportTemplates(partId) {
        const { setError } = this.props;
        const options = {
            targetType: 'part',
            targetId: partId,
            category: 'PartReport',
        };
        partId &&
            this.setState(
                {
                    isReportsLoading: true,
                },
                () => {
                    reportApi
                        .listReports(options)
                        .then(({ response, body }) => {
                            if (this.isMountedFlag) {
                                this.setState({
                                    reports: body.reports,
                                    isReportsLoading: false,
                                });
                            }
                        })
                        .catch((err) => {
                            if (this.isMountedFlag) {
                                this.setState({
                                    isReportsLoading: false,
                                });
                                setError(err);
                            }
                        });
                },
            );
    }
}

export default reduxUtility.connectComponent({
    component: ReportsInGroupModal,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError'],
});
