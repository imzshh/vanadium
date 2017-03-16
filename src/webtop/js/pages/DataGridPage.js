/**
 * Created by benyue.liu on 2016/5/9.
 */
import React, {Component, PropTypes} from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import DateTime from '../utilities/DateTime';
import {Button,Spin,Card,Form,message,Table,Dropdown,Icon,Popover} from 'antd';
import {getMetricSet,abandonDimension} from '../apis/metricSetApi';
import SamplesSettingCard from '../components/SamplesSettingCard';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';

const FormItem = Form.Item;

class DataGridPage extends Component {
    constructor(props){
        super(props);
        this.state = {
            sampleFormData:{
                timeFrom: null,
                timeTo: null,
                codes: '',
                limit: 50
            },
            cycles: [],
            dimensions: null,
            dimensionIds: [],
            selectedDimensionIdKeys: [],
            sampleVisible: false,
            metrics: [],
            isLoading : false
        };
        this.isAbandonedOrEnabledFinishFlag = true;
    }

    render(){
        let {lang,parts} = this.props;
        const {partId,regionId} = this.props.params;
        let {cycles,dimensions,metrics,sampleFormData,dimensionIds,selectedDimensionIdKeys} = this.state;
        let tableStyle = {
            height: 'calc(100vh - 265px)',
            minHeight: 300
        };
        let columns = [];
        const headStyle = {
            textAlign: 'center',
            height:'35px',
            width: '100%'
        };
        const spanStyle = {
            display: 'block',
            height: '35px',
            lineHeight: '35px',
            textAlign: 'center',
            width: 140,
            margin: 0,
            wordBreak: 'break-all'
        };
        if(cycles&&cycles.length){
            columns = [{
                title: <div style={headStyle}>{lang.monitoring}</div>,
                key:'name',
                dataIndex:'name',
                render: (item,data,index) => {
                    return <span style={Object.assign({},spanStyle,{width: 100})}>{data.name}</span>
                },
                width: 100
            }];
            cycles.forEach(item => {
                let date = item.startedAt ? DateTime.parse(item.startedAt).toString() : '';
                const titleHtml = <div style={headStyle}>
                    <span>{item.code}</span><br/>
                    <span>{date}</span>
                </div>;
                const obj = {
                    title:titleHtml,
                    key:item.id,
                    dataIndex:'cycles_'+ item.id,
                    render: (key,data,index) => {
                        const btnHtml = this.setAbandonDimensionBtn({
                            cycleId: item.id,
                            dimensionId: data.id,
                            dimensionFlag: data['flag_'+item.id+'_'+data.id]
                        });
                        const value = data['cycles_'+ item.id];
                        if(!value && value !== 0){
                            return <span style={spanStyle} className="v-table-click-span">
                                {value}
                            </span>;
                        }
                        const currentStyle = data['flag_'+item.id+'_'+data.id] == 4 ? 'v-table-click-span v-abandon-bg' : 'v-table-click-span';
                        return <Popover placement="top" title='' content={btnHtml} trigger="hover">
                                <span style={spanStyle} className={currentStyle}>
                                    {value}
                            </span>
                            </Popover>;
                    },
                    width: 140
                };
                columns.push(obj);
            });
        }
        let dataSource = [];
        if(dimensions){
            dimensions.forEach(menu => {
                if(!menu.key){
                    menu.key = menu.id;
                }
                metrics.forEach(item => {
                    if(menu.key == item.dimensionId){
                        menu['cycles_' + item.cycleId] = '';
                        menu['flag_' + item.cycleId + '_'+item.dimensionId] = item.flag;
                        if(item.deviation){
                            menu['cycles_' + item.cycleId] = item.deviation
                        }
                    }
                });
            });

            dataSource = dimensions;
            if(dimensionIds && dimensionIds.length){
                let array = [];
                dimensionIds.forEach(dimensionId => {
                    dimensions.forEach(item => {
                        if(dimensionId == item.key && array.indexOf(item) == -1){
                            array.push(item);
                        }
                    });
                });
                dataSource = array;
            }
        }
        let pagination = {
            pageSize: 50,
            total: dataSource.length
        };
        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow:'auto'
        };
        let dataGridTableHtmlStyle = 'v-table-td v-correlation-table-tr',spinHtmlStyle = 'v-hide-div';
        if(!dimensions){
            dataGridTableHtmlStyle = 'v-hide-div';
            spinHtmlStyle = 'v-init-loading';
        }
        const xValue = columns.length > 1 ? 100 + 140*(columns.length - 1) : 100;
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: {x:xValue,y:tableStyle.height},
                bodyStyle: tableStyle,
                pagination: pagination
            };
        }
        let model = parts.getById(partId);
        const exportUrl = `/export/MetricSet?partId=${partId}&DimensionIds=${dimensionIds}&timeFrom=${sampleFormData.timeFrom}&timeTo=${this.state.sampleFormData.timeTo}&Limit=${sampleFormData.limit}&Codes=${sampleFormData.codes}`;
        return (
            <div>
                <div className='v-left-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree style={treeStyle} multiple={true} lang={lang} regionId={regionId} model={model} current={selectedDimensionIdKeys}
                                              onPointIdChange={this.getDimensionIds.bind(this)}/>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading}  onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <div className='v-export-btn'>
                        <a href={exportUrl}>{lang.export}</a>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <div className={dataGridTableHtmlStyle}>
                        <Table {...tableParams} size='middle'/>
                    </div>
                    <div className={spinHtmlStyle}>
                        {lang.pleaseWaitLoadingData} <Spin />
                    </div>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                sampleFormData: data
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.getGridData(this.props);
        const {partId} = this.props.params;
        if(partId){
            this.getModels(this.props,partId);
        }
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps.params;
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            this.getGridData(nextProps);
        }
        if(partId != this.props.params.partId){
            this.getModels(nextProps,partId);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setAbandonDimensionBtn(data){
        const {lang} = this.props;
        let title = lang.abandon;
        if(data.dimensionFlag == 4){
            title = lang.enabled;
        }
        return(<span className="v-abandon-btn" onClick={() => {this.handleAbandonOrEnabledDimensionClick(data)}}>
            {title}
        </span>);
    }

    handleAbandonOrEnabledDimensionClick(data){
        if(!this.isAbandonedOrEnabledFinishFlag){
            return;
        }
        const {dimensionFlag} = data || {};
        const {setError} = this.props;
        const options = {
            cycleId: data.cycleId,
            dimensionId: data.dimensionId,
            flag: dimensionFlag == 4 ? 1 : 4
        };
        this.isAbandonedOrEnabledFinishFlag = false;
        abandonDimension(options).then(() => {

        }).then(() => {
            this.getGridData(this.props);
        }).catch(err => {
            this.isAbandonedOrEnabledFinishFlag = true;
            if(this.isMountedFlag){
                setError && setError(err);
            }
        });
    }

    getModels(nowProps,partId){
        const {parts} = nowProps;
        let model = parts.getById(partId);
        if(model){
            let dimensions = model.get('dimensions');
            if(!dimensions){
                this.props.getModelDetailRequest({modelId:partId});
            }
        }
    }

    getDimensionIds(values){
        let keys = [];
        if(values && values.length){
            values.forEach(value => {
                const dimensionList = value.split('_');
                if(dimensionList[0] == 'dimension'){
                    keys.push(dimensionList[1]);
                }
            });
        }
        this.setState({
            selectedDimensionIdKeys: values,
            dimensionIds: keys
        });
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    handleQuery(){
        this.getGridData(this.props);
    }

    getGridData(nowProps){
        if (this.state.isLoading) {return false;}
        if(this.isMountedFlag){
            this.setState({isLoading : true});
        }
        const {sampleFormData} = this.state;
        const {partId} = nowProps.params;
        if(partId){
            let options = {
                timeFrom: sampleFormData.timeFrom,
                timeTo: sampleFormData.timeTo,
                modelId: partId,
                codes: sampleFormData.codes,
                limit: sampleFormData.limit,
                includeDimensionStatistic: false
            };
            getMetricSet(options).then(({response,body}) => {
                let result = body.metricSet;
                this.isAbandonedOrEnabledFinishFlag = true;
                if(this.isMountedFlag){
                    this.setState({
                        cycles: result.cycles,
                        dimensions: result.dimensions,
                        metrics: result.metrics ,
                        isLoading : false
                    });
                }
            }).catch(err => {
                this.isAbandonedOrEnabledFinishFlag = true;
                if(this.isMountedFlag) {
                    this.setState({isLoading: false});
                }
                nowProps.setError(err);
            });
        }else{
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
        }
    }
}

export default reduxUtility.connectComponent({
    component: DataGridPage,
    stateProps: [
        'lang',
        'appState',
        'parts',
        'dimensions',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});