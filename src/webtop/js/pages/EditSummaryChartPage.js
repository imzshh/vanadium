import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import * as reportApi from '../apis/reportApi';

import {
    Button,
    Modal,
    message,
} from 'antd';

import PartSummaryControl from '../components/PartSummaryControl.js';
import PartsTree from '../components/PartsTree.js';

class EditSummaryChartPage extends Component {
    constructor(props) {
        super(props);

        this.state = {
            reportTitle: '',
            summaryItems: this.getDefaultSummaryItems(),
            selectPartModalVisible: false,
        }
    }

    render() {
        const {lang} = this.props;
        var {summaryItems} = this.state;
        if (!summaryItems || summaryItems.length != 10) {
            summaryItems = this.getDefaultSummaryItems();
        }

        return (
            <div className="v-edit-summary-chart-page">
                <div className="v-toolbar">
                    <span style={{display:'inline-block', width: 200}}>
                    <input
                        className="ant-input"
                        value={this.state.reportTitle}
                        ref="reportTitle"
                        onChange={() => this.setState({reportTitle: this.refs.reportTitle.value})} />
                    </span>
                    <Button onClick={this.handleBtnSaveChartClick.bind(this)}>{lang.save}</Button>
                </div>
                <div className="v-summary-chart">
                    <div className="v-summary-chart-center-bg"></div>
                    <div className="v-summary-chart-items">
                        {
                            summaryItems && summaryItems.map(summaryItem => {
                                return (
                                    <div
                                        key={summaryItem.index}
                                        className={"v-summary-chart-item v-summary-chart-item-" + (summaryItem.index + 1)}>
                                        <PartSummaryControl
                                            editMode={true}
                                            config={summaryItem.config}
                                            onSelectPartClick={this.handlePartSummaryControlSelectPartClick.bind(this, summaryItem.index)}
                                            onConfigChange={this.handlePartSummaryControlConfigChange.bind(this, summaryItem.index)} />
                                    </div>
                                )
                            })
                        }
                    </div>
                </div>
                <Modal
                    visible={this.state.selectPartModalVisible}
                    title={lang.pleaseSelectPart}
                    onOk={this.handleSelectPartModalCloseOk.bind(this)}
                    onCancel={this.handleSelectPartModalCloseCancel.bind(this)}>
                    <PartsTree
                        shopId={this.props.params.shopId}
                        partId={this.state.currentSelectedPartId}
                        onSelect={this.handlePartTreeNodeSelect.bind(this)} />
                </Modal>
            </div>
        )
    }

    componentDidMount() {
        var {shopId, reportId} = this.props.params;
        this.loadReportById(reportId);
    }

    componentWillReceiveProps(nextProps) {
        var {originalReportId} = this.props.params;
        var {reportId} = nextProps.params;
        if (originalReportId != reportId) {
            this.loadReportById(reportId);
        }
    }

    loadReportById(reportId) {
        if (reportId) {
            reportApi.getReportById(reportId).then(({response, body}) => {
                var report = body.report;
                if (!report) {
                    return;
                }

                var reportDetail = webtopUtility.parseJSV(report.detail);
                this.setState({
                    reportTitle: report.name,
                    summaryItems: reportDetail.summaryItems,
                });
            });
        }
    }

    getDefaultSummaryItems() {
        const summaryItems = [];
        for(let i=0; i<10; i++)
        {
            summaryItems.push({
                index: i,
                config: {}
            })
        }
        return summaryItems;
    }

    handleBtnSaveChartClick() {
        const {lang} = this.props;
        var {shopId, reportId} = this.props.params;
        var report = {
            targetType: 'Shop',
            targetId: shopId,
            category: 'SummaryChart',
            name: this.state.reportTitle,
            detail: {
                summaryItems: this.state.summaryItems
            }
        };
        if (!reportId) {
            reportApi.createReport({report}).then(() => {
                message.info(lang.saveSuccess);
            });
        } else {
            report.id = reportId;
            reportApi.updateReport({report}).then(() => {
                message.info(lang.saveSuccess);
            });
        }

    }

    handlePartSummaryControlSelectPartClick(index) {
        var config = this.state.summaryItems[index].config;
        this.setState({
            selectPartModalVisible: true,
            currentEditItemIndex: index,
            currentSelectedPartId: config.partId || 0
        })
    }

    handlePartTreeNodeSelect(keys) {
        if (!keys.length) {
            return;
        }

        var key = keys[0];
        if (key.indexOf("part_") == 0) {
            this.setState({
                currentSelectedPartId: parseInt(key.substr(5), 10)
            });
        }
    }

    handleSelectPartModalCloseOk() {
        var index = this.state.currentEditItemIndex;
        var summaryItems = this.state.summaryItems;
        var config = summaryItems[index].config || {}
        config.partId = this.state.currentSelectedPartId;
        summaryItems[index].config = config;

        this.setState({
            summaryItems: [].concat(summaryItems),
            selectPartModalVisible: false,
            currentSelectedPartId: 0
        });
    }

    handleSelectPartModalCloseCancel() {
        this.setState({
            selectPartModalVisible: false,
            currentSelectedPartId: 0
        });
    }

    handlePartSummaryControlConfigChange(index, config) {
        var summaryItems = this.state.summaryItems;
        summaryItems[index].config = config;
        this.setState({
            summaryItems: [].concat(summaryItems)
        });
    }
}

EditSummaryChartPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: EditSummaryChartPage,
    stateProps: [
        "lang"
    ],
    actionProps: [
    ]
});