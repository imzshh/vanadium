/**
 * Created by Administrator on 2016-6-29.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Card,Radio,message} from 'antd';

const RadioGroup = Radio.Group;

class QueryTypeCard extends Component {

    render(){
        const {lang,data} = this.props;
        let value = 'sample';
        if(data && data.queryType){
            value = data.queryType;
        }
        let disabled = false;
        if(data && data.regionDisabled){
            disabled = data.regionDisabled;
        }
        return (
            <Card title={lang.selectQueryType}>
                <RadioGroup onChange={this.handleQueryTypeChanged.bind(this)} value={value}>
                    <Radio key="sample" value='sample'>{lang.queryBySample}</Radio>
                    <Radio key="region" value='region' disabled={disabled}>{lang.queryByRegion}</Radio>
                    <Radio key="period" value='period'>{lang.queryPeriod} </Radio>
                </RadioGroup>
            </Card>
        )
    }

    handleQueryTypeChanged(e){
        if(this.props.onChange){
            this.props.onChange(e);
        }
    }
}

export default reduxUtility.connectComponent({
    component: QueryTypeCard,
    stateProps: [
        'lang'
    ],
    actionProps: []
});