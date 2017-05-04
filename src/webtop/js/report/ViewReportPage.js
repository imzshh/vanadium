/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {getFormConfig} from './reportFormConfigIndex';
import ReportTemplateCanvasControl from './ReportTemplateCanvasControl';
import ReportHeaderToolControl from './ReportHeaderToolControl';
import ReportParamsSetBox from './ReportParamsSetBox';
import * as reportApi from '../apis/reportApi';

class ViewReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            report: [],
            reportName: '',
            pageComponent: [],
            pageId: '',
            currentComponent: null,
            reportValue: {
                startTime: '',
                endTime: '',
                paperType: 'a4',
                zoom: 1
            }
        };
    }

    render(){
        const {params,lang} = this.props;
        const {report,pageComponent,pageId,reportName,currentComponent,reportValue} = this.state;
        const {config,type} = currentComponent || {};
        let formConfig = type ? getFormConfig(lang,type) : [];
        return (
            <div className="v-app-wrap">
                <div className="v-main-container">
                    <div className="v-view-report">
                        <div className="v-report-header">
                            <ReportHeaderToolControl report={report} page={pageComponent} pageId={pageId} params={params}
                                                     router={this.context.router} name={reportName} state='view'
                                                     onChangeReport={this.handleChangeCurrentReport.bind(this)}/>
                        </div>
                        <div className="v-make-report-content">
                            <div className="v-report-canvas">
                                <ReportTemplateCanvasControl state="view" page={pageComponent} onSelect={this.handleSelectComponent.bind(this)}/>
                            </div>
                        </div>
                        <div className="v-make-report-set">
                            <ReportParamsSetBox formConfig={formConfig} formValues={config || {}} reportFormValue={reportValue} state="view"
                                                onReportChange={this.handleReportFormParamsChange.bind(this)}
                                                onChange={this.handleComponentFormParamsChange.bind(this)}/>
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

    handleReportFormParamsChange(values){
        this.setState({
            reportValue: values
        });
    }

    handleComponentFormParamsChange(values){
        const {pageComponent,currentComponent} = this.state;
        if(values && currentComponent){
            const {id} = currentComponent || {};
            const newList = pageComponent ? [].concat(pageComponent) : [];
            let selectComponent = null;
            newList && newList.forEach((item,index) => {
                if(id == item.id){
                    selectComponent = Object.assign({}, item, {config: values});
                    newList[index] = selectComponent;
                }
            });
            this.setState({
                pageComponent: newList,
                currentComponent: selectComponent
            });
        }
    }

    handleSelectComponent(item){
        this.setState({
            currentComponent: item
        });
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