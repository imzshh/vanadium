/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';

function integratedImageData(component) {
    const {config} = component;
    const {style,imageData} = config || {};
    const initStyle = {
        width: 200,
        height: 200
    };
    const imageConfig = {
        style: style ? Object.assign({},initStyle,style) : initStyle,
        imageData: imageData || '',
    };
    return Object.assign({},component,{config: imageConfig});
}

class ImageControl extends Component {

    render() {
        const {component,zIndex} = this.props;
        const {config} = integratedImageData(component);
        const {style,imageData = ''} = config || {};
        let defaultStyle = {width:200,height:200};
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        return <div style={defaultStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            {
                imageData ? <img src={'data:image/jpg;base64,' + imageData} alt="No image selected" width={defaultStyle.width}
                                 height={defaultStyle.height} className="v-report-image"/> :
                    <div className="v-report-image v-report-image-text">
                        <div className="v-report-image-center">No image selected</div>
                    </div>
            }
        </div>
    }

    componentDidMount(){
        const {component,index,onInitSet} = this.props;
        const imageData = integratedImageData(component);
        onInitSet && onInitSet(imageData,index);
    }

    handleSelectCurrentImageComponent(){
        const {onSet,component,index} = this.props;
        const imageData = integratedImageData(component);
        onSet && onSet(imageData,index);
    }
}

module.exports = ImageControl;