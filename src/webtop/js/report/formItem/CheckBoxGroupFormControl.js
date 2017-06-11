/**
 * Created by benyue.liu on 2017/6/9.
 */
import React, {Component} from 'react';
import {Checkbox} from 'antd';
const CheckboxGroup = Checkbox.Group;

class CheckBoxGroupFormControl extends Component {

    render(){
        const {value,horizontal,children} = this.props;
        if(horizontal){
            const options = [];
            children && children.forEach(item => {
                options.push({label: item.name,value: item.value});
            });
            return <CheckboxGroup value={value || []} options={options} onChange={this.handleCheckboxGroupValueChange.bind(this)}/>
        }
        return <Checkbox.Group value={value || []} onChange={this.handleCheckboxGroupValueChange.bind(this)}>
                {
                    children && children.map((item,index) => {
                        return <Checkbox value={item.value} key={index}>{item.name}</Checkbox>;
                    })
                }
        </Checkbox.Group>
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value} = this.props;
        return nextProps.value != value;
    }

    handleCheckboxGroupValueChange(value){
        const {onChange} = this.props;
        onChange(value);
    }
}

module.exports = CheckBoxGroupFormControl;