import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import * as reportApi from '../apis/reportApi';

import {
    Button
} from 'antd';

class SummaryChartsPage extends Component {
    constructor(props) {
        super(props);
        this.state = {};
    }

    render() {
        const {lang, params} = this.props;
        const {summaryCharts} = this.state;
        const {shopId, reportId} = params;

        return (
            <div className="v-chart-page v-summary-charts-page">
                <div className="v-chart-container">
                    <div className="v-left-form">
                        <div className="v-toolbar">
                            <Button onClick={this.handleBtnNewChartClick.bind(this)}>{lang.new}</Button>
                        </div>
                        <div className="v-list">
                            {
                                summaryCharts && summaryCharts.map(summaryChart => {
                                    return (
                                        <div className="v-list-item">
                                            <div className="v-list-item-actions">
                                                <Link to={`/shops/${shopId}/summary/${summaryChart.id}/edit`}>{lang.edit}</Link>
                                            </div>

                                            <Link to={`/shops/${shopId}/summary/${summaryChart.id}`}>{summaryChart.name}</Link>
                                        </div>
                                    )
                                })
                            }
                        </div>
                    </div>
                    <div className="v-right-chart">
                        {this.props.children}
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        reportApi.listReports({
            targetType: 'Shop',
            targetId: this.props.params.shopId,
            category: 'SummaryChart'
        }).then(({response, body}) => {
            console.log(body)
            this.setState({
                summaryCharts: body.reports
            });
        });
    }

    handleBtnNewChartClick() {
        let {shopId} = this.props.params;
        let {routes} = this.props;
        let url = `/shops/${shopId}/summary/new`;
        this.context.router.push(url);
    }
}

SummaryChartsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: SummaryChartsPage,
    stateProps: [
        "lang"
    ],
    actionProps: [
    ]
});