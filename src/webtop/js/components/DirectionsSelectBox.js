/**
 * Created by Administrator on 2016/6/8 0008.
 */
import React, {Component} from 'react';
import {Card,Checkbox,message} from 'antd';

const CheckboxGroup = Checkbox.Group;

class DirectionsSelectBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            checkValue:[]
        }
    }

    render(){

        return (
            <div>
                <Checkbox value='all' onChange={this.handleAllChange.bind(this)} >全部</Checkbox><br/>
                <Checkbox value='X' onChange={this.handleXChange.bind(this)} >X</Checkbox><br/>
                <Checkbox value='Y' onChange={this.handleYChange.bind(this)} >Y</Checkbox><br/>
                <Checkbox value='Z' onChange={this.handleZChange.bind(this)} >Z</Checkbox>
            </div>
        )
    }

    componentWillMount(){
        let {checkValue} = this.state;
        if(this.props.onCheckbox){
            this.props.onCheckbox(checkValue);
        }
    }

    handleAllChange(e){
        this.settingCheckValueState(e);
    }

    handleXChange(e){
        this.settingCheckValueState(e);
    }

    handleYChange(e){
        this.settingCheckValueState(e);
    }

    handleZChange(e){
        this.settingCheckValueState(e);
    }

    settingCheckValueState(e){
        let value = e.target.value;
        let {checkValue} = this.state;
        let newArray = [].concat(checkValue);
        let isExist = isCheckboxValue(value);
        if(e.target.checked){
            if(!isExist){
                newArray.push(value);
            }
        }else{
            if(isExist){
                newArray.forEach((item,index) => {
                    if(item == value){
                        newArray.splice(index,1);
                    }
                });
            }
        }
        if(this.props.onCheckbox){
            this.props.onCheckbox(newArray);
        }
        this.setState({
            checkValue: newArray
        });
    }

    isCheckboxValue(value){
        let {checkValue} = this.state;
        let isExist = false;
        checkValue.forEach(item => {
            if(item == value){
                isExist = true;
            }
        });
        return isExist;
    }
}

module.exports = DirectionsSelectBox;