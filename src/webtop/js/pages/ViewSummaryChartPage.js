import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as reportApi from '../apis/reportApi';

import {
    Button,
    Modal,
    Input,
    message,
} from 'antd';

import PartSummaryControl from '../components/PartSummaryControl.js';

class ViewSummaryChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportTitle: '',
            components: null,
            masterComponent: null,
            currentComponents: null
        };
    }

    render() {
        const {lang} = this.props;
        const {components,currentComponents,reportTitle} = this.state;
        if (!components || !components.length) {
            return null;
        }
        let imgOptions = [],summaryOptions = [],chartHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        console.log(3434,currentComponents);
        if(currentComponents && currentComponents.length){
            currentComponents.forEach(component => {
                if(component.componentType == 'PartSummary'){
                    const config = component.componentConfig;
                    const summaryStyle = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                        border: '1px solid #cccccc'
                    };
                    const summaryHtml = <PartSummaryControl style={summaryStyle} config={config} key={component.id} subData={component.subComponents} parentData={component.subComponents}
                                                    onViewSubNode={this.handleViewSubNodeOfCurrentNode.bind(this)}/>;
                    summaryOptions.push(summaryHtml);
                }else if(component.componentType == 'PartPicture'){
                    const imgUrl = "data:image/jpg;base64," + component.componentConfig.imageData;
                    const imgStyle = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height
                    };
                    const imgHtml = <img key={component.id} src={imgUrl} alt="" style={imgStyle}/>;
                    imgOptions.push(imgHtml);
                }
            });
        }
        chartHtml = <div>
            {imgOptions}
            {summaryOptions}
        </div>;
        return (
            <div>
                <div className="v-summary-chart-tools">
                    <ul className="v-station-report-name-ul">
                        <li>{lang.name}</li>
                        <li><Input value={reportTitle} disabled={true}/></li>
                    </ul>
                    <div className='v-toolbar' style={{marginLeft: '250px'}}>
                        <Button onClick={this.handleBackUpLevel.bind(this)}>{lang.backSuperior}</Button>
                    </div>
                </div>
                <div className="v-summary-chart-content">
                    {chartHtml}
                </div>
            </div>
        )
    }

    componentDidMount() {
        var {shopId, reportId} = this.props.params;
        this.loadReportById(reportId);
    }

    componentWillReceiveProps(nextProps) {
        let {reportId} = nextProps.params;
        if (this.props.params.reportId != reportId) {
            this.loadReportById(reportId);
        }
    }

    handleBackUpLevel(){
        const {masterComponent,components} = this.state;
        let masterComponentId = null;
        if(masterComponent){
            masterComponentId = masterComponent.id;
        }
        const loop = (data,parentComponent) => {
            if(!data || !data.length){
                return null;
            }
            data.forEach(item => {
                const subComponents = item.subComponents;
                let isContinue = true,master = null,currentComponents = [];
                if(item.id == masterComponentId){
                    isContinue = false;
                    if(parentComponent){
                        currentComponents = parentComponent.subComponents;
                        master = parentComponent.masterComponent;
                    }else{
                        currentComponents = components;
                        master = null;
                    }
                }else if(!masterComponentId){
                    isContinue = false;
                    currentComponents = components;
                    master = null;
                }
                if(isContinue){
                    loop(subComponents,item);
                }else{
                    this.setState({
                        currentComponents: currentComponents,
                        masterComponent: master
                    });
                }
            });
        };
        loop(components);
    }

    handleViewSubNodeOfCurrentNode(subData,parentData){
        this.setState({
            masterComponent: parentData,
            currentComponents: subData
        });
    }

    loadReportById(reportId) {
        if (reportId) {
            reportApi.getReportById(reportId).then(({response, body}) => {
                var report = body.report;
                if (!report) {
                    return;
                }
                var reportDetail = report.detail;
                this.setState({
                    reportTitle: report.name,
                    components: reportDetail.components,
                    currentComponents: reportDetail.components
                });
            });
        }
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