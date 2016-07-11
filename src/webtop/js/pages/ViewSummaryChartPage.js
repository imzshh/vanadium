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

class ViewSummaryChartPage extends Component {
    constructor(props) {
        super(props);

        this.state = {
            reportTitle: '',
            summaryItems: this.getDefaultSummaryItems(),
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
                <div className="v-summary-chart-title">{this.state.reportTitle}</div>
                <div className="v-summary-chart">
                    <div className="v-summary-chart-center-bg"></div>
                    <div className="v-summary-chart-items">
                        {
                            summaryItems && summaryItems.map(summaryItem => {
                                if (!summaryItem.config.partId) {
                                    return null;
                                }

                                return (
                                    <div
                                        key={summaryItem.index}
                                        className={"v-summary-chart-item v-summary-chart-item-" + (summaryItem.index + 1)}>
                                        <PartSummaryControl
                                            config={summaryItem.config} />
                                    </div>
                                )
                            })
                        }
                    </div>
                </div>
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
}

ViewSummaryChartPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ViewSummaryChartPage,
    stateProps: [
        "lang"
    ],
    actionProps: [
    ]
});