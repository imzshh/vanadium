/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import ReportHeaderToolControl from './ReportHeaderToolControl';
import * as reportApi from '../apis/reportApi';

class ViewReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            report: [],
            reportName: '',
            pageComponent: [],
            pageId: ''
        };
    }

    render(){
        const {params} = this.props;
        const {report,pageComponent,pageId,reportName} = this.state;
        return (
            <div className="v-app-wrap">
                <div className="v-main-container">
                    <div className="v-make-report-page">
                        <div className="v-view-report">
                            <ReportHeaderToolControl report={report} page={pageComponent} pageId={pageId} params={params}
                                                     router={this.context.router} name={reportName} state='view'
                                                     onChangeReport={this.handleChangeCurrentReport.bind(this)}/>
                            <ReportTemplateCanvasControl page={pageComponent}/>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedReportFlag = true;
        this.getReportsTemplate();
    }

    componentWillUnmount(){
        this.isMountedReportFlag = false;
    }

    handleChangeCurrentReport(report,item){
        this.setState({
            pageComponent: item.page,
            pageId: item.id
        });
    }

    getReportsTemplate(){
        const {setError} = this.props;
        const {reportId} = this.props.params || {};
        if(reportId && reportId != 'new'){
            reportApi.getReportById(reportId).then(({response,body}) => {
                if(this.isMountedReportFlag){
                    const {detail,name} = body.report || {};
                    const item = detail && detail.length ? detail[0] : null;
                    this.setState({
                        report: detail || [],
                        reportName: name,
                        pageComponent: item ? item.page : [],
                        pageId: item ? item.id : ''
                    });
                }
            }).catch(err => {
                if(this.isMountedReportFlag){
                    setError && setError(err);
                }
            });
        }
    }
}


ViewReportPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ViewReportPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});