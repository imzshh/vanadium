/**
 * Created by benyue.liu on 2017/5/2.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import * as reportApi from '../apis/reportApi';

class ExportReportTemplatePage extends Component {

    constructor(props){
        super(props);
        this.state = {
            currentReport: []
        };
    }

    render(){
        const {currentReport} = this.state;
        const reportItems = [];
        currentReport && currentReport.forEach((item,index) => {
            let isPagingFlag = true;
            if(currentReport.length -1 == index){
                isPagingFlag = false;
            }
            reportItems.push(<ReportTemplateCanvasControl page={item.components} key={item.id}
                                                          index={index} isPaging={isPagingFlag} state="export"/>);
        });
        return (
            <div className="v-view-report-page">
                {reportItems}
            </div>
        )
    }

    componentDidMount() {
        this.isMountedReportTplFlag = true;
        this.getReportsTemplate();
    }

    componentDidUpdate(){
        const {currentReport} = this.state;
        if(currentReport && currentReport.length){
            window.dataLoadOverFlag = true;
        }
    }

    componentWillUnmount(){
        this.isMountedReportTplFlag = false;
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
                        currentReport: pages || []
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