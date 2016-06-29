/**
 * Created by Administrator on 2016-6-29.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Card,Radio,message} from 'antd';

const RadioGroup = Radio.Group;

class ShowFormatterCard extends Component {

    render(){
        const {lang,data} = this.props;
        let value = 'number';
        if(data && data.showType){
            value = data.showType;
        }
        return (
            <Card title={lang.showFormatter}>
                <RadioGroup value={value} onChange={this.handleShowTypeChanged.bind(this)}>
                    <Radio key="number" value="number">{lang.number}</Radio>
                    <Radio key="percentage" value="percentage">{lang.percentage}</Radio>
                </RadioGroup>
            </Card>
        )
    }

    handleShowTypeChanged(e){
        if(this.props.onChange){
            this.props.onChange(e);
        }
    }
}

export default reduxUtility.connectComponent({
    component: ShowFormatterCard,
    stateProps: [
        'lang'
    ],
    actionProps: []
});