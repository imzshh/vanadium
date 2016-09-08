import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import * as reportApi from '../apis/reportApi';

import {
    Button,
    Input
} from 'antd';

class SummaryChartsPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            searchValue: ''
        };
    }

    render() {
        const {lang, params} = this.props;
        const {summaryCharts,searchValue} = this.state;
        const {shopId, reportId} = params;
        let leftNavStyle = 'v-hide-div',leftNavNoData = 'v-no-data-prompt';
        if(reportId && reportId != 'new'){
            leftNavStyle = '';
            leftNavNoData = 'v-hide-div';
        }
        return (
            <div className="v-summary-charts-page">
                <div className="v-fixture-chart-left-nav"  style={{top: '55px'}}>
                    <div className="v-station-chart-add-btn">
                        <Button onClick={this.handleNewAddSummaryChartClick.bind(this)}>{lang.newAdd}</Button>
                        <Button onClick={this.handleEditSummaryChartClick.bind(this)}>{lang.edit}</Button>
                    </div>
                    <div className="v-station-chart-search-input">
                        <Input id="largeInput" size="large" placeholder={lang.query} value={searchValue}
                               onChange={this.handleSearchChanged.bind(this)}/>
                    </div>
                    <div className="v-station-chart-report-list">
                        <div className={leftNavNoData}>{lang.noData}</div>
                        <div className={leftNavStyle}>

                        </div>
                    </div>
                </div>
                <div className="v-summary-chart">
                    {this.props.children}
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
            this.setState({
                summaryCharts: body.reports
            });
        });
    }

    handleNewAddSummaryChartClick(){
        let {shopId} = this.props.params;
        let url = `/shops/${shopId}/summary/new`;
        this.context.router.push(url);
    }

    handleEditSummaryChartClick(){
        let {shopId,reportId} = this.props.params;
        if(reportId && reportId != 'new'){
            let url = `/shops/${shopId}/summary/${reportId}/edit`;
            this.context.router.push(url);
        }
    }

    handleSearchChanged(e){
        this.setState({
            searchValue: e.target.value
        });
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