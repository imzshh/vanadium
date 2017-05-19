/**
 * Created by benyue.liu on 2017/5/2.
 */
import React, {Component, PropTypes} from 'react';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import * as reportApi from '../apis/reportApi';
import base64 from 'base-64';

class ExportReportTemplatePage extends Component {

    constructor(props){
        super(props);
        this.state = {
            currentReport: [],
            reportAttributes: []
        };
    }

    render(){
        const {currentReport,reportAttributes} = this.state;
        let urlParams = apiUtility.getParams() || {};
        let paramsLength = (Object.keys(urlParams)).length;
        const reportAttributeList = reportAttributes ? [].concat(reportAttributes) : [];
        if(paramsLength){
            reportAttributeList && reportAttributeList.forEach(reportItem => {
                const sourceFieldValue = urlParams[reportItem.sourceFieldName];
                if(reportItem.valueSource == 'queryString' && sourceFieldValue !== undefined){
                    reportItem.value = sourceFieldValue;
                }
            });
        }
        const reportItems = [];
        currentReport && currentReport.forEach((item,index) => {
            const pageAttributes = item.attributes ? [].concat(item.attributes) : [];
            if(paramsLength){
                pageAttributes && pageAttributes.forEach(pageItem => {
                    const sourceFieldValue = urlParams[pageItem.sourceFieldName];
                    if(pageItem.valueSource == 'queryString' && sourceFieldValue !== undefined){
                        pageItem.value = sourceFieldValue;
                    }
                });
            }
            reportItems.push(<ReportTemplateCanvasControl page={item.components} key={item.id} pageAttributes={pageAttributes}
                                                          reportAttributes={reportAttributeList} params={urlParams}
                                                          index={index} isPaging={true} state="export"
                                                          onLoaded={this.handleComponentDataLoaded.bind(this)}/>);
            if(!paramsLength && index < currentReport.length - 1){
                reportItems.push(<div className="v-report-canvas-placeholder" key={index}></div>);
            }
        });
        return (
            <div className="v-export-report">
                {reportItems}
            </div>
        )
    }

    componentWillMount(){
        window.dataLoadOverFlag = false;
        this.pageDataLoadCount = 0;
    }

    componentDidMount() {
        this.isMountedReportTplFlag = true;
        this.getReportsTemplate();
    }

    componentWillUpdate(nextProps,nextState){
        const {currentReport} = nextState;
        if(currentReport != this.state.currentReport){
            if(currentReport && currentReport.length){
                this.pageDataLoadCount = currentReport.length;
            }else{
                window.dataLoadOverFlag = true;
            }
        }
    }

    componentWillUnmount(){
        this.isMountedReportTplFlag = false;
    }

    handleComponentDataLoaded(){
        this.pageDataLoadCount = this.pageDataLoadCount - 1;
        if(!this.pageDataLoadCount || this.pageDataLoadCount === 0){
            window.dataLoadOverFlag = true;
        }
    }

    getReportsTemplate(){
        const {setError} = this.props;
        const {reportId} = this.props.params || {};
        if(reportId && reportId != 'new'){
            reportApi.getReportById(reportId).then(({response,body}) => {
                if(this.isMountedReportTplFlag){
                    const {detail} = body.report || {};
                    const {attributes,pages} = detail || {};
                    this.setState({
                        currentReport: pages || [],
                        reportAttributes: attributes
                    });
                }
            }).catch(err => {
                if(this.isMountedReportTplFlag){
                    setError && setError(err);
                }
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: ExportReportTemplatePage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});